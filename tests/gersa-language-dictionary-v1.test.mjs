import { describe, expect, it } from "vitest";
import {
  CandidateScorer,
  CandidateWorkflow,
  DictionaryCandidateSchema,
  DictionaryEngine,
  DictionaryEntrySchema,
  MemoryDictionaryStore,
  createDictionaryLookupKey,
  normalizeDictionaryTerm
} from "../packages/language-dictionary/src/index.js";

const timestamp = "2026-12-06T00:00:00.000Z";

const makeEntry = (overrides = {}) => ({
  entry_id: "fil-sige",
  language_code: "fil",
  entry_type: "word",
  headword: "sige",
  normalized_headword: "sige",
  lemma_id: null,
  forms: [],
  variants: [],
  senses: [{
    sense_id: "sige-1",
    definition: "Expression used to agree or indicate readiness.",
    part_of_speech: "interjection",
    domain_tags: []
  }],
  confidence: 0.99,
  source_type: "curated",
  source_reference: "seed:fil-v1",
  status: "approved",
  version: 1,
  created_at: timestamp,
  updated_at: timestamp,
  ...overrides
});

describe("GERSA Central Language Dictionary V1 contracts", () => {
  it("accepts a valid Filipino dictionary entry", () => {
    expect(DictionaryEntrySchema.parse(makeEntry())).toMatchObject({
      language_code: "fil",
      headword: "sige",
      status: "approved"
    });
  });

  it("rejects Taglish as a dictionary language code", () => {
    expect(DictionaryEntrySchema.safeParse(makeEntry({
      language_code: "tl-en"
    })).success).toBe(false);
  });

  it("accepts a pending candidate with evidence", () => {
    const candidate = {
      candidate_id: "candidate-1",
      language_code: "fil",
      entry_type: "word",
      headword: "halimbawa",
      normalized_headword: "halimbawa",
      proposed_forms: [],
      language_hypotheses: ["fil"],
      context_tags: ["general"],
      evidence_count: 4,
      distinct_session_count: 3,
      confidence: 0.93,
      source_types: ["user_input"],
      state: "pending",
      first_seen_at: timestamp,
      last_seen_at: timestamp,
      review_note: null,
      reviewed_by: null,
      reviewed_at: null
    };
    expect(DictionaryCandidateSchema.parse(candidate).state).toBe("pending");
  });
});

describe("dictionary normalization and lookup", () => {
  it("normalizes Unicode and whitespace without stripping accents", () => {
    expect(normalizeDictionaryTerm("  CAFE\u0301   MOCHA ")).toBe("café mocha");
  });

  it("creates language- and type-specific keys", () => {
    expect(createDictionaryLookupKey("fil", "word", "Sige")).toBe("fil:word:sige");
    expect(createDictionaryLookupKey("en", "word", "Sige")).toBe("en:word:sige");
  });

  it("rejects empty lookup dimensions", () => {
    expect(() => createDictionaryLookupKey("fil", "word", "  ")).toThrow(TypeError);
  });

  it("looks up approved entries and excludes deprecated entries", async () => {
    const store = new MemoryDictionaryStore();
    await store.putEntry(makeEntry());
    await store.putEntry(makeEntry({
      entry_id: "fil-old",
      headword: "lumang salita",
      normalized_headword: "lumang salita",
      status: "deprecated"
    }));
    const engine = new DictionaryEngine(store);
    expect((await engine.lookupExact("SIGE", "fil"))?.entry_id).toBe("fil-sige");
    expect(await engine.lookupExact("lumang salita", "fil")).toBeNull();
  });
});

describe("candidate collection and human review", () => {
  it("aggregates repeated observations instead of duplicating pending candidates", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store, {
      idFactory: () => "candidate-halimbawa"
    });
    const first = await workflow.observe({
      languageCode: "fil",
      entryType: "word",
      term: "halimbawa",
      sessionIsDistinct: true,
      languageAgreement: 0.95,
      sourceAgreement: 0.9,
      contextTags: ["general"]
    });
    const second = await workflow.observe({
      languageCode: "fil",
      entryType: "word",
      term: "halimbawa",
      sessionIsDistinct: true,
      languageAgreement: 0.95,
      sourceAgreement: 0.9,
      contextTags: ["writing"]
    });

    expect(first.candidate?.candidate_id).toBe(second.candidate?.candidate_id);
    expect(second.candidate?.evidence_count).toBe(2);
    expect(second.candidate?.distinct_session_count).toBe(2);
    expect(second.candidate?.context_tags).toEqual(["general", "writing"]);
  });

  it("never automatically approves a candidate", () => {
    const score = new CandidateScorer().score({
      evidenceCount: 100,
      distinctSessionCount: 100,
      languageAgreement: 1,
      sourceAgreement: 1,
      hasSensitiveOrPersonalPattern: false
    });
    expect(score.autoApprovalAllowed).toBe(false);
  });

  it("requires an explicit reviewer to approve a candidate", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store, {
      idFactory: (() => {
        let id = 0;
        return () => `id-${++id}`;
      })()
    });
    const observed = await workflow.observe({
      languageCode: "fil",
      entryType: "word",
      term: "halimbawa",
      sessionIsDistinct: true,
      languageAgreement: 0.99,
      sourceAgreement: 0.99
    });
    const candidateId = observed.candidate.candidate_id;

    await expect(workflow.approve(candidateId, "reviewer-1", {
      senses: [{
        sense_id: "halimbawa-1",
        definition: "An example or illustration.",
        part_of_speech: "noun",
        domain_tags: []
      }],
      source_type: "community_review",
      source_reference: "review:1"
    })).resolves.toMatchObject({ status: "approved" });

    expect((await store.getCandidate(candidateId)).state).toBe("approved");
  });

  it("does not collect potentially personal or sensitive terms for review", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store);
    const result = await workflow.observe({
      languageCode: "fil",
      entryType: "word",
      term: "sample",
      sessionIsDistinct: true,
      languageAgreement: 1,
      sourceAgreement: 1,
      hasSensitiveOrPersonalPattern: true
    });
    expect(result.score.eligibleForHumanReview).toBe(false);
    expect(result.candidate.confidence).toBe(0);
  });
});
