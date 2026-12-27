# GERSA Documentation

This folder contains the consolidated GERSA architecture and development documentation.

## Active rebuild

- [GERSA Foundation Rebuild Plan](./GERSA_REBUILD_PLAN.md) — current rebuild baseline, architecture boundaries, phase gates, status vocabulary, integration rules, and approval boundaries. This is the active work plan; it does not claim that planned capabilities are implemented.

## Canonical specification and audits

- [GERSA Complete Master Blueprint](./GERSA_COMPLETE_MASTER_BLUEPRINT.md) — consolidated specification, architecture, roadmap, security model, development rules, and upstream repository reconciliation.
- [GERSA Upstream Repository Audit](./GERSA_REPOSITORY_AUDIT.md) — code-grounded status summary for the inspected upstream commit; check its audit date and baseline before using it as current status.
- [GERSA One Brain Smart Usage & Credits](./GERSA_ONE_BRAIN_SMART_USAGE_AND_CREDITS.md) — proposed burst protection, rolling usage allowances, separate generation-credit pools, cost accounting, safeguards, and rollout gates. Design only; no runtime or production quota changes.
- [GERSA One Brain Release Readiness](./GERSA_ONE_BRAIN_RELEASE_READINESS.md) — connected capabilities, configuration, migration, cost boundaries, and manual acceptance gates. Treat as a dated snapshot until refreshed.
- [GERSA Final Pre-Copilot Audit](./GERSA_FINAL_PRE_COPILOT_AUDIT.md) — dated audit findings, remaining scope gaps, release blockers, and independent review workflow.

## Status rule

Part 7 of the master blueprint and repository-grounded audits describe code found in the real GitHub repository at their stated commit and date. Earlier workspace-only audit text is historical context, not current repository status. Draft pull requests, preview deployments, detached research branches, and design documents are not part of `main` unless explicitly integrated and verified.