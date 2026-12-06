import { z } from "zod";

/**
 * GERSA Central Language Dictionary V1 contracts.
 * Language identifiers use BCP-47 language tags.
 * Taglish is represented as a language profile (tl-en), not a language code.
 */

export const DictionaryLanguageCodeSchema = z
  .string()
  .regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/);

export const DictionaryEntryTypeSchema = z.enum([
  "word",
  "phrase",
  "affix",
  "expression",
  "pattern"
]);

export const DictionaryPartOfSpeechSchema = z.enum([
  "noun",
  "pronoun",
  "verb",
  "adjective",
  "adverb",
  "preposition",
  "conjunction",
  "interjection",
  "particle",
  "determiner",
  "affix",
  "other"
]);

export const DictionarySenseSchema = z.object({
  sense_id: z.string().min(1).max(128),
  definition: z.string().trim().min(1).max(2000),
  part_of_speech: DictionaryPartOfSpeechSchema.optional(),
  domain_tags: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  usage_notes: z.string().max(1000).optional()
}).strict();

export const DictionaryEntrySchema = z.object({
  entry_id: z.string().min(1).max(128),
  language_code: DictionaryLanguageCodeSchema,
  entry_type: DictionaryEntryTypeSchema,
  headword: z.string().trim().min(1).max(200),
  normalized_headword: z.string().trim().min(1).max(200),
  lemma_id: z.string().min(1).max(128).nullable().default(null),
  forms: z.array(z.string().trim().min(1).max(200)).max(100).default([]),
  variants: z.array(z.string().trim().min(1).max(200)).max(100).default([]),
  senses: z.array(DictionarySenseSchema).max(30).default([]),
  confidence: z.number().min(0).max(1),
  source_type: z.enum(["curated", "community_review", "imported", "system"]),
  source_reference: z.string().max(500).nullable().default(null),
  status: z.enum(["approved", "deprecated"]),
  version: z.number().int().positive(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime()
}).strict();

export const DictionaryCandidateSchema = z.object({
  candidate_id: z.string().min(1).max(128),
  language_code: DictionaryLanguageCodeSchema,
  entry_type: DictionaryEntryTypeSchema,
  headword: z.string().trim().min(1).max(200),
  normalized_headword: z.string().trim().min(1).max(200),
  proposed_forms: z.array(z.string().trim().min(1).max(200)).max(50).default([]),
  language_hypotheses: z.array(DictionaryLanguageCodeSchema).max(5).default([]),
  context_tags: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  evidence_count: z.number().int().nonnegative(),
  distinct_session_count: z.number().int().nonnegative(),
  confidence: z.number().min(0).max(1),
  source_types: z.array(z.enum(["user_input", "curated_import", "reviewer"])).max(10),
  state: z.enum(["pending", "approved", "rejected", "duplicate"]),
  first_seen_at: z.string().datetime(),
  last_seen_at: z.string().datetime(),
  review_note: z.string().max(1000).nullable().default(null),
  reviewed_by: z.string().max(128).nullable().default(null),
  reviewed_at: z.string().datetime().nullable().default(null)
}).strict();

export const DictionaryVersionSchema = z.object({
  dictionary_id: z.string().min(1).max(128),
  version: z.number().int().positive(),
  schema_version: z.string().min(1).max(32),
  updated_at: z.string().datetime()
}).strict();

export type DictionaryLanguageCode = z.infer<typeof DictionaryLanguageCodeSchema>;
export type DictionaryEntryType = z.infer<typeof DictionaryEntryTypeSchema>;
export type DictionaryEntry = z.infer<typeof DictionaryEntrySchema>;
export type DictionaryCandidate = z.infer<typeof DictionaryCandidateSchema>;
export type DictionarySense = z.infer<typeof DictionarySenseSchema>;
export type DictionaryVersion = z.infer<typeof DictionaryVersionSchema>;
