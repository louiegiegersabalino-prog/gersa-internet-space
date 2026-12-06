# GERSA Central Language Dictionary V1

The package now includes validated contracts, deterministic lookup normalization,
storage adapters, and an explicit candidate review workflow.

## Implemented

- Zod contracts for entries, senses, candidates, and dictionary version metadata.
- BCP-47-style dictionary language identifiers. Taglish remains a language-analysis
  and code-switch profile, not a dictionary language code.
- Unicode NFC normalization with whitespace and case normalization for lookup keys.
- A storage contract with in-memory and browser IndexedDB implementations.
- Runtime-validated candidate observations that accept only term-level metadata;
  raw messages and arbitrary extra fields are rejected.
- Pending-candidate evidence aggregation and duplicate checks against approved
  headwords, forms, and variants.
- Explicit human approval that writes the approved entry and candidate status
  together in one storage transaction.
- A bounded evidence heuristic. It is not a probability, quality guarantee, or
  automatic approval mechanism.

## Safety and limitations

Candidate collection does not perform automated sensitive-data detection.
Callers must not submit personal, sensitive, or private conversational content.
The schema rejects raw message fields, but this is not a substitute for a
sensitive-data screening system. Candidate evidence does not retain session
identifiers; therefore `distinct_session_count` remains zero until a reviewed,
privacy-preserving session-evidence design is implemented.

Candidates always begin as pending. No score can approve a candidate. A human
reviewer must supply a definition and explicitly approve it. Revision history,
append-only audit records, cross-device synchronization, seed lexicons,
morphology catalogs, and detector integration are not implemented here.

## Storage

Use `MemoryDictionaryStore` for deterministic tests and temporary runtime use.
Use `IndexedDbDictionaryStore.open()` for browser-local persistence. The IndexedDB
adapter is local to the browser profile and is not a shared cloud dictionary.

## Boundaries

This package does not depend on Supabase or an AI provider. Existing Supabase
tables, API routes, provider integrations, frontend code, and Input Understanding
Engine V3 detectors are intentionally outside this stage. The dictionary is not
yet connected to the detectors or dashboard.
