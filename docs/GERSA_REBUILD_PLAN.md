# GERSA Foundation Rebuild Plan

**Status:** Active rebuild plan — documentation baseline established; implementation work not yet certified.  
**Baseline:** `main` at `af4c8381a49a2fecaac7f182300ead233b02c46e` (repository source inspected 2026-12-27).  
**Working branch:** `rebuild/gersa-foundation-2026-12-27`  
**Production status:** No production settings, secrets, database migrations, paid services, or deployments changed by this rebuild plan.

## 1. Purpose

Rebuild the engineering foundation of GERSA in a controlled, testable sequence while preserving useful existing work. "From the beginning" means re-establishing one source of truth, contracts, architecture boundaries, verification gates, and a safe integration path. It does **not** mean deleting the existing application or replacing working code without evidence.

The release goal is not merely a successful frontend build. GERSA must have predictable behavior, safe authorization, bounded resource use, explicit failure states, account isolation, and test evidence for each capability.

## 2. Baseline facts (source-confirmed unless otherwise marked)

- The repository is `louiegiegersabalino-prog/gersa-internet-space`; default branch is `main`.
- The inspected `main` baseline is `af4c8381a49a2fecaac7f182300ead233b02c46e`.
- The baseline GitHub Actions push workflow completed successfully (run 715). Its configured gates are `npm ci`, `npm audit --audit-level=high`, `npm test`, and `npm run build`.
- `package.json` defines a React 18 / Vite 6 application, Vitest tests, Supabase JS, Zod, and Wrangler.
- A One Brain core, planner, router, input-understanding adapter, capability registry, and production composition exist in the baseline source.
- The capability registry declares a catalogue of capabilities. A catalogue entry is not proof that its implementation is connected or production-ready.
- In the inspected baseline, `functions/api/chat.js` calls the production One Brain composition. The standalone image handler and Drama generation handler still contain direct image/provider execution paths; later draft PRs propose routing those paths through One Brain.
- Draft PRs #114, #115, and #116 contain useful candidate work. They are not part of `main`, are not automatically trusted, and must be reviewed and reconciled before any integration.
- A passing CI run verifies only the checks that workflow actually runs. It does not prove live Supabase RLS/Storage behavior, real member account isolation, browser acceptance, provider availability, billing safety, or production readiness.

## 3. Non-negotiable architecture

### 3.1 Internet Space — platform/body

Owns the website shell, member experience, workspaces, navigation, identity presentation, storage interfaces, and delivery surfaces. It must not independently decide privileged authorization or create competing AI orchestration paths.

### 3.2 One Brain — sole orchestrator

Owns request normalization, input understanding, intent/capability selection, planning, context assembly, policy checks, execution dispatch, result normalization, evidence/uncertainty labels, and operation-state reporting.

All user-facing AI capabilities must be connected through One Brain contracts. A module may own its domain-specific workflow, but it must not bypass the orchestrator to call providers directly.

### 3.3 GERSA Defense — independent security authority

Owns authentication/authorization policy enforcement, risk decisions, approval verification, abuse controls, isolation boundaries, audit events, and fail-closed behavior. One Brain may request an authorization decision; it must not grant itself permission or treat a model-generated statement as approval.

### 3.4 Engines, providers, and tools — replaceable components

Providers and specialist engines are adapters behind explicit contracts. A provider being configured, listed, or present in an environment does not authorize its use. Provider selection, fallback, cost ceilings, and member eligibility must be explicit and testable.

## 4. Shared contracts required before feature expansion

Every operation must have:

- A validated request schema, bounded input size, authenticated principal, and explicit capability.
- A stable operation/request ID and idempotency behavior where retries could duplicate side effects.
- A lifecycle state: `PENDING`, `RUNNING`, `COMPLETED`, `FAILED`, `UNKNOWN`, or `CANCELLED`; approval-gated operations also expose `PENDING_APPROVAL`.
- A structured result/error contract with safe user-facing messages and redacted diagnostics.
- Explicit timeout, retry, cancellation, concurrency, and resource-budget rules.
- Evidence/provenance for research or factual outputs; uncertainty and contradiction handling.
- A clear boundary between preparation/validation, authorization, quota reservation, execution, and settlement.
- Tests for success, invalid input, unauthorized access, cross-account access, provider failure, timeout, retry, duplicate request, cancellation, and partial/unknown outcome as applicable.

## 5. Rebuild phases and exit gates

| Phase | Scope | Exit gate |
|---|---|---|
| 0 — Baseline | Verify main commit, CI, dependencies, routes, tests, workflows, database migrations, and open candidate branches. | Evidence-backed inventory; no unknown branch treated as integrated. |
| 1 — Canonical specification | Reconcile the master blueprint, owner-confirmed additions, Part 8/global creation requirements, detached compute/local-inference specs, and current code status. | One canonical index and one current status matrix; historical audits labeled as historical. |
| 2 — Core contracts | Define request/result, operation state, capability, authorization, evidence, error, resource, and provider contracts. | Contract tests pass; no feature-specific direct provider route remains undocumented. |
| 3 — One Brain | Harden input understanding, routing, planner, registry, context, authorization handoff, execution, normalization, and observability. | All supported AI entry points use One Brain; unsupported capabilities fail honestly and safely. |
| 4 — Defense | Verify authentication, server-side authorization, approval binding, account isolation, RLS/Storage, rate limits, abuse controls, and audit logs. | Security tests pass; live verification explicitly recorded where required; privileged operations fail closed. |
| 5 — Platform modules | Reconcile and integrate chat, research, files, image, Drama/story, video/documentary, and workspace modules. | Each module has a registered capability, domain contract, tests, and truthful availability label. |
| 6 — Local and optional compute | Specify Local Studio/Ollama, read-only hardware detection, compatibility checks, Smart Installer, optional ComfyUI, Colab/temporary compute, and disk-streaming research. | Read-only preflight works; installs, downloads, paid compute, and remote execution require explicit user approval. |
| 7 — Reliability and release | Add regression, integration, security, performance/resource, browser, migration, rollback, and preview checks. | Release checklist complete; no critical/high security failures; manual/live gaps disclosed; owner approves release separately. |

A phase cannot be marked complete because its documentation exists. Completion requires the phase's stated evidence.

## 6. Required status vocabulary

Use these labels consistently:

- **Verified in source** — implementation is present and inspected.
- **Automated tests passed** — named tests passed on a named commit.
- **Preview verified** — a specific preview deployment was checked; this is not production.
- **Live verified** — the actual authenticated/runtime integration was exercised and evidence recorded.
- **Partial** — only part of the requirement is implemented or verified.
- **Designed** — documented but not implemented.
- **Research only** — experimental investigation; not a shipping dependency.
- **Blocked** — a dependency, permission, approval, or missing evidence prevents completion.
- **Not started** — no implementation evidence yet.

Never use "working", "complete", "secure", "available", or "production-ready" without saying what was tested and where.

## 7. Integration rules for existing work

- Review PRs #114–#116 and their dependency lineage against the current `main` baseline. Do not merge them blindly or treat PR descriptions as test evidence.
- Preserve useful isolated fixes, but port/rebase them onto the rebuild branch only after checking changed files, authorization ordering, duplicate code, and regression coverage.
- Reconcile the global creation / language requirements from PR #62 into the canonical specification; do not merge its stale branch directly.
- Reconcile the latest owner-confirmed scope from PR #105 and the detached temporary-compute and Kimi disk-streaming research specifications. These are scope inputs, not implementation proof.
- Keep old audits as historical records. Add a current audit rather than silently rewriting the historical facts.

## 8. Safety and change-control boundaries

The rebuild branch may contain reviewed source and documentation changes. The following require separate, explicit approval immediately before the action:

- Merging to `main` or closing/merging existing PRs.
- Production deployment or changes to Cloudflare production configuration.
- Applying Supabase migrations or changing production RLS/Storage policies/data.
- Creating, rotating, exposing, or changing secrets/provider settings.
- Enabling paid providers, subscriptions, GPU/Colab compute, or other billable services.
- Downloading large model checkpoints or installing software on the user's PC.
- Executing automation that affects external accounts, users, or data.

Never commit secrets. Never use service-role credentials in browser code. Treat all model output, retrieved content, conversation history, and external documents as untrusted input.

## 9. Current next actions

1. Finish the baseline inventory and map each master requirement to source files, tests, and verification evidence.
2. Reconcile the latest approved scope into the canonical blueprint and docs index.
3. Review the One Brain / Defense boundary and operation contracts before changing runtime paths.
4. Reconcile the candidate PR code and select the smallest safe integration sequence.
5. Run the full configured CI suite after each isolated change and record exact commit/run evidence.

**Current rebuild status:** Phase 0 is in progress. The baseline CI push run passed; broader live and manual verification remains outstanding.
