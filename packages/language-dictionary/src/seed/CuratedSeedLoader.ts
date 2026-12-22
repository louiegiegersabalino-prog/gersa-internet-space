import { DictionaryEntrySchema } from "../types.js";
import type { DictionaryEntry } from "../types.js";
import { normalizeDictionaryTerm } from "../normalization.js";
import type { DictionaryStore } from "../storage/DictionaryStore.js";

const DEFAULT_TRUSTED_HOSTS = ["kwfdiksiyonaryo.ph", "www.kwfdiksiyonaryo.ph", "kwf.gov.ph", "www.kwf.gov.ph"];

export interface CuratedSeedOptions {
  entries: unknown[];
  store: DictionaryStore;
  trustedHosts?: string[];
}

export interface CuratedSeedResult {
  inserted: number;
  skipped: number;
}

/**
 * Imports only reviewed, approved entries with explicit HTTPS source provenance.
 * It never promotes pending candidates, overwrites existing entries, or fetches
 * third-party dictionary content. Source data must be lawfully obtained first.
 */
export async function importCuratedDictionarySeed({
  entries,
  store,
  trustedHosts = DEFAULT_TRUSTED_HOSTS
}: CuratedSeedOptions): Promise<CuratedSeedResult> {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new TypeError("A non-empty curated dictionary seed is required.");
  }
  if (!store || typeof store.listEntries !== "function" || typeof store.saveEntry !== "function") {
    throw new TypeError("A valid dictionary store is required.");
  }
  if (!Array.isArray(trustedHosts) || trustedHosts.length === 0) {
    throw new TypeError("At least one trusted source host is required.");
  }

  const normalizedHosts = new Set(trustedHosts.map(host => String(host).toLowerCase()));
  const validated = entries.map(raw => {
    const entry = DictionaryEntrySchema.parse(raw);
    if (entry.status !== "approved" || entry.source_type !== "curated") {
      throw new TypeError("Seed entries must be explicitly curated and approved.");
    }
    if (entry.normalized_headword !== normalizeDictionaryTerm(entry.headword)) {
      throw new TypeError("Seed entry normalized_headword does not match its headword.");
    }
    if (!entry.source_reference) {
      throw new TypeError("Every curated seed entry must include a source reference.");
    }
    let source: URL;
    try {
      source = new URL(entry.source_reference);
    } catch {
      throw new TypeError("Curated seed source references must be valid HTTPS URLs.");
    }
    if (source.protocol !== "https:") {
      throw new TypeError("Curated seed source references must use HTTPS.");
    }
    if (!normalizedHosts.has(source.hostname.toLowerCase())) {
      throw new TypeError("Curated seed source host is not trusted.");
    }
    return entry;
  });

  const ids = new Set<string>();
  for (const entry of validated) {
    if (ids.has(entry.entry_id)) throw new TypeError("Duplicate entry_id in curated seed.");
    ids.add(entry.entry_id);
  }

  // Validate the entire batch and check collisions before writing anything.
  const existing = await store.listEntries();
  const byId = new Map(existing.map(entry => [entry.entry_id, entry]));
  let inserted = 0;
  let skipped = 0;
  for (const entry of validated) {
    const current = byId.get(entry.entry_id);
    if (current && JSON.stringify(current) !== JSON.stringify(entry)) {
      throw new Error("Curated seed entry_id conflicts with an existing dictionary entry.");
    }
    if (current) skipped += 1;
    else inserted += 1;
  }

  for (const entry of validated) {
    if (!byId.has(entry.entry_id)) await store.saveEntry(entry);
  }
  return { inserted, skipped };
}
