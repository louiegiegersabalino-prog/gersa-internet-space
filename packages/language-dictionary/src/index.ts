/**
 * GERSA Central Language Dictionary V1 foundation.
 *
 * This entry point intentionally exports only the validated data contracts
 * and deterministic normalization utilities. Storage adapters and candidate
 * workflows belong to later implementation stages.
 */
export {
  DictionaryLanguageCodeSchema,
  DictionaryEntryTypeSchema,
  DictionaryPartOfSpeechSchema,
  DictionarySenseSchema,
  DictionaryEntrySchema,
  DictionaryCandidateSchema,
  DictionaryVersionSchema
} from "./types.js";

export type {
  DictionaryLanguageCode,
  DictionaryEntryType,
  DictionaryEntry,
  DictionaryCandidate,
  DictionarySense,
  DictionaryVersion
} from "./types.js";

export {
  normalizeDictionaryTerm,
  createDictionaryLookupKey
} from "./normalization.js";
