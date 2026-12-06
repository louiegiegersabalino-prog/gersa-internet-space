/**
 * Deterministic dictionary-key normalization.
 * Preserve accents and original display spelling; normalize only Unicode form,
 * surrounding/repeated whitespace, and case for lookup keys.
 */
export function normalizeDictionaryTerm(value: string): string {
  if (typeof value !== "string") {
    throw new TypeError("Dictionary term must be a string.");
  }

  return value
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .toLowerCase();
}

export function createDictionaryLookupKey(
  languageCode: string,
  entryType: string,
  term: string
): string {
  const language = languageCode.trim().toLowerCase();
  const type = entryType.trim().toLowerCase();
  const normalizedTerm = normalizeDictionaryTerm(term);

  if (!language || !type || !normalizedTerm) {
    throw new TypeError("Language, entry type, and term are required.");
  }

  return [language, type, normalizedTerm].join(":");
}
