import { z } from "zod";
import {
  DictionaryCandidateSchema,
  DictionaryEntrySchema,
  DictionaryLanguageCodeSchema,
  DictionaryEntryTypeSchema
} from "../types.js";
import type { DictionaryCandidate, DictionaryEntry } from "../types.js";
import { normalizeDictionaryTerm } from "../normalization.js";
import type { DictionaryStore } from "../storage/DictionaryStore.js";
import { findDictionaryDuplicate } from "./DuplicateDetector.js";
import { scoreDictionaryCandidate } from "./CandidateScorer.js";

const ObservationSchema = z.object({
  candidate_id: z.string().trim().min(1).max(128),
  language_code: DictionaryLanguageCodeSchema,
  entry_type: DictionaryEntryTypeSchema,
  headword: z.string().trim().min(1).max(200),
  proposed_forms: z.array(z.string().trim().min(1).max(200)).max(50).default([]),
  language_hypotheses: z.array(DictionaryLanguageCodeSchema).max(5).default([]),
  context_tags: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  source_type: z.enum(["user_input", "curated_import", "reviewer"]),
  observed_at: z.string().datetime()
}).strict();

export type DictionaryObservation = z.input<typeof ObservationSchema>;

export class CandidateWorkflow {
  constructor(
    private readonly store: DictionaryStore,
    private readonly makeId: () => string = () => crypto.randomUUID()
  ) {}

  async collect(input: DictionaryObservation): Promise<DictionaryCandidate> {
    const observation = ObservationSchema.parse(input);
    const normalized = normalizeDictionaryTerm(observation.headword);
    const [entries, candidates] = await Promise.all([
      this.store.listEntries(),
      this.store.listCandidates()
    ]);
    const duplicate = findDictionaryDuplicate(
      observation.language_code,
      observation.entry_type,
      normalized,
      entries,
      candidates
    );

    if (duplicate?.kind === "approved_entry") {
      throw new Error("This term already exists in an approved dictionary entry.");
    }

    const existing = duplicate?.kind === "pending_candidate" ? duplicate.candidate : null;
    const candidate = DictionaryCandidateSchema.parse(existing ? {
      ...existing,
      proposed_forms: [...new Set([...existing.proposed_forms, ...observation.proposed_forms])],
      language_hypotheses: [...new Set([...existing.language_hypotheses, ...observation.language_hypotheses])],
      context_tags: [...new Set([...existing.context_tags, ...observation.context_tags])],
      evidence_count: existing.evidence_count + 1,
      confidence: scoreDictionaryCandidate({
        ...existing,
        evidence_count: existing.evidence_count + 1
      }),
      source_types: [...new Set([...existing.source_types, observation.source_type])],
      last_seen_at: observation.observed_at
    } : {
      candidate_id: observation.candidate_id || this.makeId(),
      language_code: observation.language_code,
      entry_type: observation.entry_type,
      headword: observation.headword,
      normalized_headword: normalized,
      proposed_forms: observation.proposed_forms,
      language_hypotheses: observation.language_hypotheses,
      context_tags: observation.context_tags,
      evidence_count: 1,
      distinct_session_count: 0,
      confidence: 0.1,
      source_types: [observation.source_type],
      state: "pending",
      first_seen_at: observation.observed_at,
      last_seen_at: observation.observed_at,
      review_note: null,
      reviewed_by: null,
      reviewed_at: null
    });
    await this.store.saveCandidate(candidate);
    return candidate;
  }

  async approve(candidateId: string, reviewerId: string, definition: string): Promise<DictionaryEntry> {
    const reviewer = z.string().trim().min(1).max(128).parse(reviewerId);
    const cleanDefinition = z.string().trim().min(1).max(2000).parse(definition);
    const candidate = await this.store.getCandidate(candidateId);
    if (!candidate || candidate.state !== "pending") {
      throw new Error("Only a pending candidate can be approved.");
    }

    const now = new Date().toISOString();
    const entry = DictionaryEntrySchema.parse({
      entry_id: this.makeId(),
      language_code: candidate.language_code,
      entry_type: candidate.entry_type,
      headword: candidate.headword,
      normalized_headword: candidate.normalized_headword,
      lemma_id: null,
      forms: candidate.proposed_forms,
      variants: [],
      senses: [{
        sense_id: this.makeId(),
        definition: cleanDefinition,
        domain_tags: candidate.context_tags
      }],
      confidence: candidate.confidence,
      source_type: "community_review",
      source_reference: null,
      status: "approved",
      version: 1,
      created_at: now,
      updated_at: now
    });
    await this.store.approveCandidateAtomically(candidateId, entry, reviewer, now);
    return entry;
  }
}
