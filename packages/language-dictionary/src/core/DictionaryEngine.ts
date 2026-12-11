import {
  DictionaryEntryTypeSchema,
  DictionaryLanguageCodeSchema,
  type DictionaryEntry
} from "../types.js";
import type { DictionaryStore } from "../storage/DictionaryStore.js";
import { normalizeDictionaryTerm } from "../normalization.js";

export type DictionaryMatchKind = "headword" | "form" | "variant";

export interface DictionaryLookupResult {
  entry: DictionaryEntry;
  matched_term: string;
  match_kind: DictionaryMatchKind;
  normalized_term: string;
}

/** Exact normalized lookup over approved dictionary entries only. */
export class DictionaryEngine {
  constructor(private readonly store: DictionaryStore) {}

  async lookup(languageCode: string, entryType: string, term: string): Promise<DictionaryLookupResult | null> {
    const matches = await this.lookupAll(languageCode, entryType, term);
    return matches[0] ?? null;
  }

  async lookupAll(languageCode: string, entryType: string, term: string): Promise<DictionaryLookupResult[]> {
    const language = DictionaryLanguageCodeSchema.parse(languageCode);
    const type = DictionaryEntryTypeSchema.parse(entryType);
    const normalizedTerm = normalizeDictionaryTerm(term);
    if (!normalizedTerm) throw new TypeError("Dictionary lookup term is required.");

    const entries = await this.store.listEntries();
    const matches: Array<DictionaryLookupResult & { priority: number }> = [];

    for (const entry of entries) {
      if (entry.status !== "approved" ||
          entry.language_code.toLowerCase() !== language.toLowerCase() ||
          entry.entry_type !== type) continue;

      if (normalizeDictionaryTerm(entry.headword) === normalizedTerm) {
        matches.push({ entry, matched_term: entry.headword, match_kind: "headword", normalized_term: normalizedTerm, priority: 0 });
        continue;
      }
      const form = entry.forms.find(value => normalizeDictionaryTerm(value) === normalizedTerm);
      if (form !== undefined) {
        matches.push({ entry, matched_term: form, match_kind: "form", normalized_term: normalizedTerm, priority: 1 });
        continue;
      }
      const variant = entry.variants.find(value => normalizeDictionaryTerm(value) === normalizedTerm);
      if (variant !== undefined) {
        matches.push({ entry, matched_term: variant, match_kind: "variant", normalized_term: normalizedTerm, priority: 2 });
      }
    }

    return matches
      .sort((a, b) => a.priority - b.priority || a.entry.entry_id.localeCompare(b.entry.entry_id))
      .map(({ priority: _priority, ...result }) => result);
  }
}
