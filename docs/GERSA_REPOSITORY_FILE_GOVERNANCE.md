# GERSA Repository File Governance

> Applies to all new work and refactoring. The master blueprint remains the canonical architecture specification.

## Directory responsibilities

| Location | Owns | Must not become |
| --- | --- | --- |
| `src/` | React UI, routes, client state, reusable view components | A second backend, provider-secret store, or competing AI router |
| `functions/` | Cloudflare Pages API handlers and server-side adapters | A collection of duplicated authorization/provider policies |
| `functions/_lib/` | Shared server contracts, auth/config helpers, One Brain, Defense/policy adapters, bounded engines | A catch-all for unrelated UI or duplicated business rules |
| `supabase/` | Database schema, ordered migrations, Storage policies and database tests | A place for unreviewed production SQL changes |
| `tests/` and colocated test files | Unit, contract, integration, security, and regression tests | Untested feature-only scaffolding |
| `.github/workflows/` | CI and guarded preview/release automation | Automatic production changes without approval gates |
| `scripts/` | Reproducible development, audit, build, and deployment utilities | Hidden destructive operations |
| `docs/` | Blueprint, status ledger, feature specifications, audits, runbooks | Multiple conflicting master plans |

## File change rules

1. Inspect the current directory and imports before adding, moving, or renaming a file.
2. Assign one owner to each route, schema, policy, capability contract, and shared helper.
3. Keep API routes thin: validate, authenticate, authorize, enforce limits, delegate, normalize, and map errors.
4. Keep One Brain as the sole task orchestrator. Keep GERSA Defense independent for policy and authorization.
5. Reuse shared schemas and helpers; do not create duplicate variants to bypass an existing contract.
6. Keep tests beside the module or in the established test directory; update test fixtures and self-audit rules when adding routes.
7. When moving a file, update imports, route discovery, tests, docs links, CI scripts, and deployment assumptions in the same change.
8. Preserve migrations as append-only, ordered history. Never rewrite an applied migration; use a new migration with rollback notes.
9. Keep secrets, `.env`, `.dev.vars`, model files, generated assets, caches, and personal data out of Git.
10. Use clear kebab-case names for new docs/utilities. Avoid creating multiple documents that claim to be the master blueprint or current status.

## Safe refactor workflow

1. Record baseline branch/commit and clean test/build results.
2. Inventory every import, API route, database dependency, environment binding, and test fixture affected.
3. Make one logical refactor per isolated branch.
4. Add regression tests before or with the refactor.
5. Run the full test suite and production build; run targeted RLS/API/browser checks where relevant.
6. Review diff for deleted functionality, route collisions, security regressions, secret exposure, and changed migration behavior.
7. Open a draft PR with evidence and rollback plan. Do not merge, deploy, change production settings, or apply live migrations without separate explicit approval.

## Completion criteria

A file is not "fixed" merely because it was renamed or formatted. The change is complete only when imports resolve, routes are discovered, tests pass, build passes, related workflows pass, and relevant runtime behavior is verified. Mark anything not tested as unverified.
