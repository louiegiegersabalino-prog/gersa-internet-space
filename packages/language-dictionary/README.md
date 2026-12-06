# GERSA Central Language Dictionary V1

This package establishes the shared language-data contract for GERSA. It is a
foundation package only: existing V3 detectors are not changed or connected in
this proposal.

## Architecture decisions

1. **One shared source of language data.** English, Filipino, Taglish/code-switch
   analysis, typo assistance, and future language analyzers will consume the same
   dictionary service instead of maintaining private word lists.
2. **Language identifiers are explicit.** Dictionary entries use BCP-47 language
   tags (for example, `en`, `fil`, `es`). Taglish is a language profile /
   code-switch pattern (`tl-en`), not a standalone BCP-47 language code.
3. **Separate entries, senses, forms, and variants.** A spelling variant does not
   automatically become a separate meaning. Inflected forms can point to a lemma.
4. **Candidate collection is not approval.** Newly observed terms enter a
   candidate workflow. Duplicate checks, language/context validation, evidence
   aggregation, confidence scoring, review state, and version history are
   required before a candidate becomes an approved entry.
5. **Privacy by design.** Candidate records contain term-level evidence counts,
   language hypotheses, and broad context tags only. They must not store complete
   user messages or private conversation excerpts.
6. **Local-first storage.** The runtime contract will support a persistent local
   database (IndexedDB in the browser) and optional synchronization adapters.
   The dictionary core must continue to work offline. Supabase synchronization
   is a later adapter, not a dependency of the language engine.
7. **No silent destructive updates.** Approved entries are versioned. Changes
   create revisions; deprecated entries remain traceable.
8. **Human authority.** Automatic candidate collection may be enabled, but
   automatic approval remains disabled until confidence thresholds have been
   calibrated against reviewed language data.

## V1 data model

- **Dictionary entry:** canonical headword, language, entry type, lemma link,
  forms, variants, senses, confidence, provenance, status, and version.
- **Candidate:** proposed term, language hypotheses, context tags, evidence
  counts, confidence, state, and review metadata. No raw user message.
- **Revision:** immutable before/after record for every approved-entry change.
- **Dictionary metadata:** dictionary/schema version and update timestamp.

The current code introduces validated TypeScript/Zod contracts and deterministic
lookup-key normalization. Repository interfaces, IndexedDB persistence,
candidate scoring/review policies, revision storage, seed lexicons, and detector
integration are subsequent implementation steps.

## Duplicate key

A canonical duplicate key is:

`language_code + entry_type + normalize(headword)`

Normalization uses Unicode NFC, trims and collapses whitespace, and lowercases
for lookup. It does not strip accents or discard the original display spelling.

## Initial language scope

- English: `en`
- Filipino: `fil`
- Tagalog-specific material, where distinct: `tl`
- Taglish: represented by the language-analysis profile `tl-en` and
  code-switch evidence, not as a normal dictionary language code.

## Explicit non-goals

- No external AI/LLM API is used as the dictionary brain.
- No changes to `functions/api/*`, provider engines, Supabase profile schema,
  frontend, or existing Input Understanding Engine detectors.
- No automatic acceptance of arbitrary observed words.
- No claim that the current V3 heuristic detectors have already been integrated.
