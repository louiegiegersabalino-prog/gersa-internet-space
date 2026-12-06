import {
  DictionaryCandidateSchema,
  DictionaryEntrySchema,
  type DictionaryCandidate,
  type DictionaryEntry
} from "../types.js";
import { normalizeDictionaryTerm } from "../normalization.js";
import { CandidateScorer, type CandidateEvidence } from "./CandidateScorer.js";
import { DuplicateDetector } from "./DuplicateDetector.js";
import type { DictionaryStore } from "../storage/DictionaryStore.js";

export interface CandidateObservation {
  languageCode: string;
  entryType: DictionaryCandidate["entry_type"];
  term: string;
  proposedForms?: string[];
  languageHypotheses?: string[];
  contextTags?: string[];
  sessionIsDistinct: boolean;
  languageAgreement: number;
  sourceAgreement: number;
  hasSensitiveOrPersonalPattern?: boolean;
  observedAt?: string;
}

export interface CandidateWorkflowOptions {
  idFactory?: () => string;
  minimumReviewScore?: number;
}

export class CandidateWorkflow {
  private readonly scorer = new CandidateScorer();
  private readonly duplicateDetector = new DuplicateDetector();
  private readonly idFactory: () => string;
  private readonly minimumReviewScore: number;

  constructor(
    private readonly store: DictionaryStore,
    options: CandidateWorkflowOptions = {}
  ) {
    this.idFactory = options.idFactory ?? (() =>
      globalThis.crypto?.randomUUID?.() ??
      `candidate-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    this.minimumReviewScore = options.minimumReviewScore ?? 0.65;
    if (!Number.isFinite(this.minimumReviewScore) ||
        this.minimumReviewScore < 0 || this.minimumReviewScore > 1) {
      throw new RangeError("minimumReviewScore must be between 0 and 1.");
    }
  }

  async observe(input: CandidateObservation): Promise<{
    candidate: DictionaryCandidate | null;
    duplicate: ReturnType<DuplicateDetector["findMatch"]>;
    score: ReturnType<CandidateScorer["score"]> | null;
  }> {
    const term = input.term.trim();
    const normalized = normalizeDictionaryTerm(term);
    if (!term || term.length > 200) {
      throw new TypeError("Candidate term must contain 1–200 characters.");
    }

    const [entries, candidates] = await Promise.all([
      this.store.listEntries(),
      this.store.listCandidates()
    ]);
    const duplicate = this.duplicateDetector.findMatch(
      input.languageCode, input.entryType, term, entries, candidates
    );

    // Approved entries/forms block candidate creation. A pending candidate,
    // however, must accumulate evidence rather than block later observations.
    if (duplicate && duplicate.kind !== "candidate") {
      return { candidate: null, duplicate, score: null };
    }

    const now = input.observedAt ?? new Date().toISOString();
    const existing = candidates.find((item) =>
      item.state === "pending" &&
      item.language_code === input.languageCode &&
      item.entry_type === input.entryType &&
      item.normalized_headword === normalized
    );

    const evidenceCount = (existing?.evidence_count ?? 0) + 1;
    const distinctSessionCount = (existing?.distinct_session_count ?? 0) +
      (input.sessionIsDistinct ? 1 : 0);
    const evidence: CandidateEvidence = {
      evidenceCount,
      distinctSessionCount,
      languageAgreement: clamp(input.languageAgreement),
      sourceAgreement: clamp(input.sourceAgreement),
      hasSensitiveOrPersonalPattern: input.hasSensitiveOrPersonalPattern ?? false
    };
    const scored = this.scorer.score(evidence);

    const candidate = DictionaryCandidateSchema.parse({
      candidate_id: existing?.candidate_id ?? this.idFactory(),
      language_code: input.languageCode,
      entry_type: input.entryType,
      headword: existing?.headword ?? term,
      normalized_headword: normalized,
      proposed_forms: unique([...(existing?.proposed_forms ?? []), ...(input.proposedForms ?? [])]),
      language_hypotheses: unique([...(existing?.language_hypotheses ?? []), ...(input.languageHypotheses ?? [])]),
      context_tags: unique([...(existing?.context_tags ?? []), ...(input.contextTags ?? [])]),
      evidence_count: evidenceCount,
      distinct_session_count: distinctSessionCount,
      confidence: scored.score,
      source_types: unique([...(existing?.source_types ?? []), "user_input"]),
      state: "pending",
      first_seen_at: existing?.first_seen_at ?? now,
      last_seen_at: now,
      review_note: scored.reasons.join(" ") || null,
      reviewed_by: null,
      reviewed_at: null
    });

    await this.store.putCandidate(candidate);
    return {
      candidate,
      duplicate: null,
      score: {
        ...scored,
        eligibleForHumanReview: scored.eligibleForHumanReview &&
          scored.score >= this.minimumReviewScore
      }
    };
  }

  async approve(
    candidateId: string,
    reviewerId: string,
    entryDetails: Pick<DictionaryEntry, "senses" | "source_type" | "source_reference">
  ): Promise<DictionaryEntry> {
    if (!reviewerId.trim()) throw new TypeError("A reviewer identity is required.");
    const candidate = await this.store.getCandidate(candidateId);
    if (!candidate || candidate.state !== "pending") {
      throw new Error("Only an existing pending candidate can be approved.");
    }

    const [entries, candidates] = await Promise.all([
      this.store.listEntries(),
      this.store.listCandidates()
    ]);
    const duplicate = this.duplicateDetector.findMatch(
      candidate.language_code, candidate.entry_type, candidate.headword,
      entries, candidates.filter((item) => item.candidate_id !== candidateId)
    );
    if (duplicate) throw new Error("Candidate now conflicts with an existing dictionary entry.");

    const now = new Date().toISOString();
    const entry = DictionaryEntrySchema.parse({
      entry_id: this.idFactory(),
      language_code: candidate.language_code,
      entry_type: candidate.entry_type,
      headword: candidate.headword,
      normalized_headword: candidate.normalized_headword,
      lemma_id: null,
      forms: candidate.proposed_forms,
      variants: [],
      senses: entryDetails.senses,
      confidence: candidate.confidence,
      source_type: entryDetails.source_type,
      source_reference: entryDetails.source_reference,
      status: "approved",
      version: 1,
      created_at: now,
      updated_at: now
    });

    // Store adapters must be durable; V1 keeps the entry and review record
    // separate. A transactional commit API will be required for multi-writer sync.
    await this.store.putEntry(entry);
    await this.store.putCandidate({
      ...candidate,
      state: "approved",
      reviewed_by: reviewerId,
      reviewed_at: now,
      review_note: "Approved by an authorized human reviewer."
    });
    return entry;
  }

  async reject(candidateId: string, reviewerId: string, reason: string): Promise<DictionaryCandidate> {
    if (!reviewerId.trim()) throw new TypeError("A reviewer identity is required.");
    const candidate = await this.store.getCandidate(candidateId);
    if (!candidate || candidate.state !== "pending") {
      throw new Error("Only an existing pending candidate can be rejected.");
    }
    const updated: DictionaryCandidate = {
      ...candidate,
      state: "rejected",
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
      review_note: reason.trim().slice(0, 1000) || "Rejected by reviewer."
    };
    await this.store.putCandidate(updated);
    return updated;
  }
}

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}
