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

export * from "./storage/index.js";
export * from "./core/index.js";
