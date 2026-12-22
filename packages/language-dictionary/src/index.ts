/** GERSA Central Language Dictionary V1 public package API. */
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
export { normalizeDictionaryTerm, createDictionaryLookupKey } from "./normalization.js";
export { importCuratedDictionarySeed } from "./seed/CuratedSeedLoader.js";
export type { CuratedSeedOptions, CuratedSeedResult } from "./seed/CuratedSeedLoader.js";
export { CandidateWorkflow, DictionaryEngine, scoreDictionaryCandidate, findDictionaryDuplicate } from "./core/index.js";
export type { DictionaryLookupResult, DictionaryMatchKind, DictionaryObservation } from "./core/index.js";
export { MemoryDictionaryStore, IndexedDbDictionaryStore } from "./storage/index.js";
export type { DictionaryStore } from "./storage/index.js";
