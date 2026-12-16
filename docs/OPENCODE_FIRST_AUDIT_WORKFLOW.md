# OpenCode First: GERSA Full Website Audit

**Purpose:** Make OpenCode + DeepSeek V4.1 Flash Free the first coding-agent step in the GERSA audit and record one evidence-based audit report before any remediation.

**Status:** Workflow prepared; local OpenCode installation, free-model availability, and the full audit have **not yet been verified**.

## 1. First tool and model

1. Install OpenCode from the official website: https://opencode.ai/
2. Open the actual GERSA repository root (the folder containing `package.json`, `src/`, `functions/`, and `supabase/`).
3. Confirm the project-level `AGENTS.md` and `opencode.jsonc` are loaded.
4. Run `/models` and select **DeepSeek V4.1 Flash Free** only if the current model picker explicitly identifies it as free.
5. Do not configure or connect an API key for this free-first workflow. Do not choose a paid model, paid variant, credit purchase, or auto-recharge. Stop if the free offer is unavailable or a payment step appears.

The model offer may be temporary and subject to limits. “Free” means no payment is authorized by this project workflow; it is not a guarantee of permanent availability or unlimited usage.

## 2. Audit-only operating mode

- Start in Plan mode and perform source inspection before proposing changes. When ready to save audit notes, switch to Build mode only for report writing; the project permission file allows edits only under `docs/audits/**`. Do not use Build mode to change application files.
- The project config denies edits outside `docs/audits/**`; it asks before shell commands and denies pushes, destructive Git commands, deployment, and database push commands.
- Never bypass or weaken these permissions.
- Do not run `/init` if it would overwrite or replace existing project instructions. The checked-in `AGENTS.md` is the project instruction source.
- The first audit must not change application code, tests, migrations, secrets, dependencies, provider configuration, hosting configuration, or production data.
- The only audit write location is `docs/audits/2026-12-gersa-full-website-audit/`.

## 3. Complete audit scope

Audit the repository and map every area to evidence and a status:

1. Repository structure, package scripts, dependencies, build configuration, and GitHub Actions.
2. Public website, desktop/mobile layouts, navigation, shared chat composer and message rendering.
3. Authentication, session handling, authorization, member/admin separation, and Self-Audit isolation.
4. GERSA One Brain request lifecycle, intent routing, provider adapters, fallback behavior, context/history, capability boundaries, and truthful modality claims.
5. AI Studio, Overview, My Files, Story & Scene Creator, Meta Video Generator, Security Center, Settings, and all other user-visible workspaces.
6. Cloudflare Pages Functions, request validation, rate limits, error handling, logging, and runtime bindings.
7. Supabase schema, migrations, RLS policies, Storage policies, ownership checks, and migration ordering (review SQL only; never apply it).
8. Secrets handling and privacy boundaries (inspect source/config patterns only; never inspect secret values).
9. Upload/download flows, generated artifacts, attachment hydration, persistence, recovery, and data isolation.
10. Tests, CI, build, dependency audit, code quality, error paths, regression coverage, and missing E2E/mobile checks.
11. Performance, accessibility, responsive behavior, SEO, browser compatibility, reliability, and graceful degradation.
12. Preview deployment and release gates. Separate a preview check from authenticated production verification; do not access production accounts or change settings without explicit authorization.
13. Blueprint reconciliation: compare target requirements against actual code and test evidence. Do not mark a feature implemented merely because it is documented.

Use the latest PR and branch state as context, but inspect the exact checked-out commit. Do not assume an earlier audit still describes the current tree.

## 4. Evidence and status rules

For every finding, record:
- ID (for example `GERSA-AUD-001`)
- Title and affected subsystem
- Severity: Critical / High / Medium / Low / Informational
- Confidence: High / Medium / Low
- Status: Confirmed / Suspected / Blocked / Not tested
- Evidence: exact file path, line range, commit SHA, test output, or browser observation
- Impact and affected user journey
- Reproduction/validation steps
- Safe recommendation and dependencies
- Whether owner approval is required

Use these separate verification labels:
- **Documented:** requirement exists in the blueprint.
- **Code-present:** implementation is present in source.
- **Test-passed:** a named test command actually passed on the recorded commit.
- **Preview-verified:** the exact preview was actually exercised and the observed journey recorded.
- **Production-verified:** the live production journey was actually exercised with authorization.

Never convert one status into another. A successful build is not proof of a working browser journey. A signed-out admin gate is not proof of authenticated admin authorization. A deployment success message is not proof that the site works end-to-end.

## 5. Audit report files

Create and maintain the following under this folder only:

- `executive-summary.md` — scope, commit, overall result, major risks, blockers, and what remains unverified.
- `coverage-matrix.md` — every subsystem, inspected files, evidence, status, and coverage gaps.
- `findings.md` — individually numbered findings with severity, confidence, evidence, impact, and recommendation.
- `verification-log.md` — exact commands, dates, commit SHA, exit codes, test totals, browser/device, and observed results.
- `remediation-roadmap.md` — ordered recommendations, dependencies, regression tests, risk, and owner approval gates.
- `progress.md` — append-only progress log so work can resume without losing completed audit coverage.

Never place tokens, credentials, private user content, raw environment values, or personal data in audit records.

## 6. Safe execution sequence

1. Record the exact branch and commit SHA; inspect `git status` and existing changes without altering them.
2. Build a repository and subsystem inventory.
3. Read the Master Blueprint and Repository Audit Guide.
4. Inspect source files and migrations; map frontend-to-backend flows.
5. Inspect automated tests and CI configuration. Ask before running commands; report actual exit codes.
6. Inspect the latest Cloudflare preview only when a verified preview URL is supplied. Do not sign in using stored credentials or alter accounts.
7. Record every result and limitation in the audit report folder.
8. Reconcile all audit findings with the blueprint and existing test evidence.
9. Produce the executive report and stop for owner review.

## 7. Remediation is a separate approved stage

After the full report is presented:
- Do not automatically fix findings.
- The owner selects which findings to address.
- Create a new isolated branch for approved work.
- Preserve all existing working behavior; use additive-only changes.
- Add focused regression tests and run the relevant existing suite.
- Re-audit the changed areas and report before/after evidence.
- No merge, production deployment, database migration, role change, billing activation, or paid infrastructure upgrade without explicit owner approval.

## 8. Initial prompt for OpenCode

Paste this as the first task after selecting the free model:

> Read AGENTS.md first, then follow docs/OPENCODE_FIRST_AUDIT_WORKFLOW.md exactly. This is a read-only, evidence-based full audit of the current GERSA Internet Space repository. Do not modify application code, tests, migrations, dependencies, secrets, deployment settings, or production data. Inspect the whole repository systematically, compare actual code with the Master Blueprint and Repository Audit Guide, run only safe checks after asking permission, and record all findings in docs/audits/2026-12-gersa-full-website-audit/. Preserve every existing working feature. Do not fix anything. Do not use paid models or APIs. Stop after producing the complete report and wait for owner approval.
