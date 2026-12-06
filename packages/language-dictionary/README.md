# GERSA Central Language Dictionary V1

The V1 package begins with shared, validated language-data contracts for the
GERSA Input Understanding Engine and future One Brain language modules.

## Implemented in this foundation

- Zod contracts for dictionary entries, senses, candidates, and version metadata.
- BCP-47-style language identifiers for dictionary entries. Taglish remains a
  language-analysis/code-switch profile, not a dictionary language code.
- Deterministic Unicode NFC normalization and language/type-specific lookup keys.
- Focused tests for schema validation and lookup normalization.

## Architecture decisions

1. **One shared source of language data.** English, Filipino, typo assistance,
   Taglish/code-switch analysis, and future language analyzers are intended to
   consume this package through reviewed adapters.
2. **Explicit language identity.** Entries use language tags such as `en`,
   `fil`, and `tl`. Taglish is a code-switch analysis profile, not a dictionary
   language code.
3. **Separate entries, senses, forms, and variants.** A spelling variant does
   not automatically become a separate meaning. Inflected forms can point to a lemma.
4. **Candidate collection is not approval.** Unknown terms may become candidates
   in a later workflow. Duplicate checks and evidence scoring do not establish
   truth. No candidate may be automatically approved.
5. **Privacy by design.** Future candidate collection must avoid full user
   messages and private conversation excerpts, and must exclude sensitive or
   personal data from shared dictionary review.
6. **Local-first storage.** Browser persistence and controlled in-memory
   adapters are planned behind a storage contract; they are not implemented here.
7. **No silent destructive updates.** Approved entries will need versioning,
   append-only revision history, and conflict-safe synchronization before
   shared editing is enabled.
8. **Human authority.** A human reviewer must explicitly approve or reject
   candidates. Any future candidate score is an evidence heuristic, not a probability.

## Scope and implementation boundaries

This pull request is the data-contract and architecture foundation only.
It does not implement storage adapters, candidate scoring or review workflows,
dictionary lookup engines, revision/audit storage, seed lexicons, or detector
integration.

The package does not depend on Supabase or an AI provider. Existing Supabase
profile tables, API routes, provider integrations, frontend code, and Input
Understanding Engine V3 detectors remain untouched.

## Planned subsequent stages

- Storage interface and in-memory / IndexedDB adapters.
- Duplicate detection, candidate evidence scoring, and explicit reviewer workflow.
- Dictionary lookup across approved entries, forms, and variants.
- Append-only revision/audit storage and conflict-safe synchronization.
- Curated English and Filipino seed lexicons with source/license provenance.
- Language morphology/affix and Taglish pattern catalogs.
- Reviewed adapters and integration into Input Understanding Engine V3.
- Confidence calibration against a reviewed corpus and privacy/security testing.

These are planned capabilities, not implemented functionality. This foundation
does not claim that existing detectors already consume a central dictionary.
