import { describe, expect, it } from "vitest";
import {
  CandidateWorkflow,
  DictionaryEngine,
  MemoryDictionaryStore
} from "../packages/language-dictionary/src/index.js";

const at = "2026-12-06T00:00:00.000Z";

const entry = (overrides = {}) => ({
  entry_id: "fil-sige",
  language_code: "fil",
  entry_type: "word",
  headword: "sige",
  normalized_headword: "sige",
  lemma_id: null,
  forms: ["sige-sige"],
  variants: ["sigeh"],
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
  created_at: at,
  updated_at: at,
  ...overrides
});

describe("GERSA DictionaryEngine", () => {
  it("finds an approved headword using normalized case and whitespace", async () => {
    const store = new MemoryDictionaryStore();
    await store.saveEntry(entry());
    const engine = new DictionaryEngine(store);

    const result = await engine.lookup("fil", "word", "  SIGE  ");

    expect(result).toMatchObject({
      matched_term: "sige",
      match_kind: "headword",
      normalized_term: "sige"
    });
  });

  it("resolves approved forms and variants to their parent entry", async () => {
    const store = new MemoryDictionaryStore();
    await store.saveEntry(entry());
    const engine = new DictionaryEngine(store);

    expect((await engine.lookup("fil", "word", "SIGE-SIGE"))?.match_kind).toBe("form");
    expect((await engine.lookup("fil", "word", "Sigeh"))?.match_kind).toBe("variant");
  });

  it("does not return deprecated entries or entries from another language or type", async () => {
    const store = new MemoryDictionaryStore();
    await store.saveEntry(entry({ entry_id: "deprecated", status: "deprecated" }));
    await store.saveEntry(entry({ entry_id: "english", language_code: "en" }));
    await store.saveEntry(entry({ entry_id: "phrase", entry_type: "phrase" }));
    const engine = new DictionaryEngine(store);

    expect(await engine.lookup("fil", "word", "sige")).toBeNull();
  });

  it("does not expose a stored pending candidate as a dictionary match", async () => {
    const store = new MemoryDictionaryStore();
    const workflow = new CandidateWorkflow(store);
    await workflow.collect({
      candidate_id: "candidate-unreviewed-word",
      language_code: "fil",
      entry_type: "word",
      headword: "unreviewed-word",
      proposed_forms: [],
      language_hypotheses: ["fil"],
      context_tags: [],
      source_type: "user_input",
      observed_at: at
    });

    const candidates = await store.listCandidates();
    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      candidate_id: "candidate-unreviewed-word",
      state: "pending",
      headword: "unreviewed-word"
    });

    const engine = new DictionaryEngine(store);
    expect(await engine.lookup("fil", "word", "unreviewed-word")).toBeNull();
    expect(await engine.lookup("fil", "word", "UNREVIEWED-WORD")).toBeNull();
  });

  it("returns all matching entries in deterministic priority order", async () => {
    const store = new MemoryDictionaryStore();
    await store.saveEntry(entry({ entry_id: "z-form", headword: "other", forms: ["sige"] }));
    await store.saveEntry(entry({ entry_id: "b-headword" }));
    await store.saveEntry(entry({ entry_id: "a-headword" }));
    const engine = new DictionaryEngine(store);

    const results = await engine.lookupAll("fil", "word", "sige");

    expect(results.map((result) => result.entry.entry_id)).toEqual([
      "a-headword", "b-headword", "z-form"
    ]);
    expect(results.map((result) => result.match_kind)).toEqual([
      "headword", "headword", "form"
    ]);
  });

  it("rejects invalid lookup dimensions and empty terms", async () => {
    const engine = new DictionaryEngine(new MemoryDictionaryStore());

    await expect(engine.lookup("tl-en", "word", "hello")).rejects.toThrow();
    await expect(engine.lookup("fil", "unknown", "hello")).rejects.toThrow();
    await expect(engine.lookup("fil", "word", "   ")).rejects.toThrow(/required/);
  });
});
