# GERSA Central Language Dictionary V1

The V1 package is the shared language-data foundation intended for GERSA Input
Understanding Engine and future One Brain language modules.

## Implemented in this proposal

- Validated Zod contracts for dictionary entries, senses, candidates, and version metadata.
- Deterministic Unicode NFC normalization and language/type-specific lookup keys.
- A storage contract with in-memory and browser IndexedDB implementations.
- Shared dictionary lookup for approved entries and their forms.
- Duplicate detection for approved entries, variants, and pending candidates.
- Candidate observation aggregation, evidence scoring, and explicit reviewer approval/rejection.
- Tests for validation, lookup, candidate aggregation, human approval, and sensitive-content exclusion.

## Architecture decisions

1. **One shared source of language data.** English, Filipino, typo assistance,
   Taglish/code-switch analysis, and future language analyzers will use this package.
2. **Explicit language identity.** Entries use language tags such as `en`,
   `fil`, and `tl`. Taglish is a code-switch analysis profile, not a dictionary
   language code.
3. **Separate entries, senses, forms, and variants.** A spelling variant does
   not automatically become a separate meaning. Inflected forms can point to a lemma.
4. **Candidate collection is not approval.** Unknown terms are candidates.
   Duplicate checks and evidence scoring do not establish truth. V1 never
   automatically approves a candidate.
5. **Privacy by design.** Candidate records store term-level evidence counts,
   language hypotheses, and broad context tags only. They must not store full
   user messages or private conversation excerpts. Sensitive/personal-pattern
   candidates are excluded from human-review eligibility.
6. **Local-first storage.** IndexedDB provides browser persistence without a
   network dependency. The in-memory store supports tests and controlled fallback.
   Optional synchronization adapters can be added later.
7. **No silent destructive updates.** Approved entries have status and version
   fields. Append-only revision history and conflict-safe multi-device sync are
   still required before shared cloud editing.
8. **Human authority.** A reviewer identity is required to approve or reject a
   candidate. Candidate score is an evidence heuristic, not a probability.

## Storage and integration boundaries

The dictionary core does not depend on Supabase or an AI provider. IndexedDB is
a local browser adapter; a future desktop runtime can provide a SQLite adapter,
and optional cloud synchronization can be implemented behind the same store
contract. Existing Supabase profile tables and API integrations remain untouched.

## Not yet implemented

- Append-only revision/audit storage and cross-device conflict resolution.
- Curated English and Filipino seed lexicons with source/license provenance.
- Language morphology/affix and Taglish pattern catalogs.
- Production detector adapters and integration into Input Understanding Engine V3.
- Automated confidence calibration against a reviewed corpus.
- Transactional multi-writer approval for synchronized repositories.

These remain separate reviewable stages; this package does not claim that the
existing detectors already consume the central dictionary.
