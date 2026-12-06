import { describe, expect, it } from "vitest";
import {
  DictionaryCandidateSchema,
  DictionaryEntrySchema,
  createDictionaryLookupKey,
  normalizeDictionaryTerm
} from "../packages/language-dictionary/src/index.js";

const timestamp = "2026-12-06T00:00:00.000Z";

describe("GERSA Central Language Dictionary V1 contracts", () => {
  it("accepts a valid Filipino dictionary entry", () => {
    const entry = {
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
        domain_tags: [],
      }],
      confidence: 0.99,
      source_type: "curated",
      source_reference: "seed:fil-v1",
      status: "approved",
      version: 1,
      created_at: timestamp,
      updated_at: timestamp
    };

    expect(DictionaryEntrySchema.parse(entry)).toMatchObject({
      language_code: "fil",
      headword: "sige",
      status: "approved"
    });
  });

  it("rejects Taglish as a dictionary language code", () => {
    const result = DictionaryEntrySchema.safeParse({
      entry_id: "taglish-1",
      language_code: "tl-en",
      entry_type: "word",
      headword: "check",
      normalized_headword: "check",
      confidence: 0.9,
      source_type: "curated",
      status: "approved",
      version: 1,
      created_at: timestamp,
      updated_at: timestamp
    });

    expect(result.success).toBe(false);
  });

  it("requires candidate evidence and a valid state", () => {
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

describe("dictionary key normalization", () => {
  it("normalizes Unicode and repeated whitespace without removing accents", () => {
    expect(normalizeDictionaryTerm("  CAFE\u0301   MOCHA ")).toBe("café mocha");
  });

  it("creates language- and type-specific duplicate keys", () => {
    expect(createDictionaryLookupKey("fil", "word", "Sige"))
      .toBe("fil:word:sige");
    expect(createDictionaryLookupKey("en", "word", "Sige"))
      .toBe("en:word:sige");
  });

  it("rejects empty lookup dimensions", () => {
    expect(() => createDictionaryLookupKey("fil", "word", "  "))
      .toThrow(TypeError);
  });
});
