# GERSA Documentation Index

**Canonical specification:** [GERSA Complete Master Blueprint](./GERSA_COMPLETE_MASTER_BLUEPRINT.md).  
**Current implementation record:** [Blueprint Implementation Status](./GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md).  
**Repository entry point:** [README](../README.md).

## Current working documents

- [GERSA Complete Master Blueprint](./GERSA_COMPLETE_MASTER_BLUEPRINT.md) — single source of truth for product scope, architecture, One Brain, GERSA Defense, global language/creation, security, compute, local hardware, development sequence, and governance.
- [Blueprint Implementation Status](./GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md) — evidence-based status ledger; status labels must include branch/commit and verification evidence.
- [Repository File Governance](./GERSA_REPOSITORY_FILE_GOVERNANCE.md) — directory responsibilities and safe file-change rules.
- [One Brain Smart Usage & Credits](./GERSA_ONE_BRAIN_SMART_USAGE_AND_CREDITS.md) — proposed usage protection, generation-credit pools, cost accounting, safeguards, and rollout gates; design only unless implementation evidence says otherwise.
- [One Brain Release Readiness](./GERSA_ONE_BRAIN_RELEASE_READINESS.md) — configuration, migration, cost boundaries, and acceptance gates.

## Audits and historical records

- [Repository Audit](./GERSA_REPOSITORY_AUDIT.md) — repository-grounded audit; use its inspected commit and date when interpreting findings.
- [Final Pre-Copilot Audit](./GERSA_FINAL_PRE_COPILOT_AUDIT.md) — historical audit findings and review checklist.
- [One Brain Code Audit (2026-12-16)](./GERSA_ONE_BRAIN_CODE_AUDIT_2026-12-16.md) — dated historical code snapshot; not a live status source.
- [Repository Integration Audit (2026-12-27)](./GERSA_REPOSITORY_INTEGRATION_AUDIT_2026-12-27.md) — integration inventory and branch/PR reconciliation snapshot. Refresh before using it as current state.

## Workflow and specialist guidance

- [OpenCode First Audit Workflow](./OPENCODE_FIRST_AUDIT_WORKFLOW.md) — audit-first workflow guidance.

## Status and maintenance rules

1. The master blueprint defines intended behavior; it does not prove implementation.
2. The implementation-status ledger is the only current status summary. Update it when code, tests, preview, or runtime evidence changes.
3. Historical audit documents are preserved for traceability. Do not silently rewrite old findings; publish a dated follow-up.
4. Detached feature branches and draft PRs are not part of `main`. Their specifications must be reconciled before integration.
5. Do not mark a feature complete from a passing build alone. Browser, RLS, provider, migration, and production checks are separate evidence.
6. Production settings, secrets, live migrations, merge, paid services, and production deployment require separate explicit approval.
