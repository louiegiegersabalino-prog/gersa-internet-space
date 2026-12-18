import { describe, expect, it } from "vitest";
import { importCuratedDictionarySeed } from "../packages/language-dictionary/src/seed/CuratedSeedLoader.js";
import { MemoryDictionaryStore } from "../packages/language-dictionary/src/index.js";

const at = "2026-12-06T00:00:00.000Z";
const entry = (overrides = {}) => ({
  entry_id: "fil-bahay", language_code: "fil", entry_type: "word", headword: "bahay",
  normalized_headword: "bahay", lemma_id: null, forms: [], variants: [],
  senses: [{ sense_id: "bahay-1", definition: "A curated test definition.", part_of_speech: "noun", domain_tags: [] }],
  confidence: 1, source_type: "curated", source_reference: "https://kwfdiksiyonaryo.ph/?query=bahay",
  status: "approved", version: 1, created_at: at, updated_at: at, ...overrides
});

describe("curated dictionary seed loader", () => {
  it("imports reviewed entries and is idempotent", async () => {
    const store = new MemoryDictionaryStore();
    expect(await importCuratedDictionarySeed({ entries: [entry()], store })).toEqual({ inserted: 1, skipped: 0 });
    expect(await importCuratedDictionarySeed({ entries: [entry()], store })).toEqual({ inserted: 0, skipped: 1 });
    expect(await store.listEntries()).toHaveLength(1);
  });

  it("rejects pending or non-curated entries", async () => {
    const store = new MemoryDictionaryStore();
    await expect(importCuratedDictionarySeed({ entries: [entry({ status: "deprecated" })], store })).rejects.toThrow(/curated and approved/);
    await expect(importCuratedDictionarySeed({ entries: [entry({ source_type: "system" })], store })).rejects.toThrow(/curated and approved/);
  });

  it("rejects missing, non-HTTPS, or untrusted provenance", async () => {
    const store = new MemoryDictionaryStore();
    await expect(importCuratedDictionarySeed({ entries: [entry({ source_reference: null })], store })).rejects.toThrow(/source reference/);
    await expect(importCuratedDictionarySeed({ entries: [entry({ source_reference: "http://kwfdiksiyonaryo.ph/?query=bahay" })], store })).rejects.toThrow(/HTTPS/);
    await expect(importCuratedDictionarySeed({ entries: [entry({ source_reference: "https://example.com/bahay" })], store })).rejects.toThrow(/not trusted/);
  });

  it("rejects inconsistent normalized headwords and duplicate IDs before writing", async () => {
    const store = new MemoryDictionaryStore();
    await expect(importCuratedDictionarySeed({ entries: [entry({ normalized_headword: "ibang-salita" })], store })).rejects.toThrow(/normalized_headword/);
    await expect(importCuratedDictionarySeed({ entries: [entry(), entry()], store })).rejects.toThrow(/Duplicate entry_id/);
    expect(await store.listEntries()).toHaveLength(0);
  });

  it("never overwrites a conflicting existing entry", async () => {
    const store = new MemoryDictionaryStore();
    await store.saveEntry(entry());
    await expect(importCuratedDictionarySeed({ entries: [entry({ headword: "tahanan", normalized_headword: "tahanan" })], store })).rejects.toThrow(/conflicts/);
    expect((await store.listEntries())[0].headword).toBe("bahay");
  });
});
