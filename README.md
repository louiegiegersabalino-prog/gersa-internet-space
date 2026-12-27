# GERSA Internet Space

**GERSA Internet Space** is the web platform (the body) of the GERSA ecosystem. The intended architecture has one task orchestrator—**GERSA One Brain**—with **GERSA Defense** independently enforcing authorization, policy, risk, and operation controls. AI providers and specialist engines are bounded components, not separate authorities.

> **Source of truth:** [GERSA Complete Master Blueprint](docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md). This README is the project entry point and practical guide; it does not replace the blueprint.

## Project status

This repository is an active development project. Do not interpret a feature card, route, branch name, PR title, design document, or successful build as proof that a complete user workflow works.

Implementation states are maintained in [Blueprint Implementation Status](docs/GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md):
- `VERIFIED_IMPLEMENTED` — required code and relevant automated/runtime checks passed.
- `IMPLEMENTED_UNVERIFIED` — implementation exists, but required verification is incomplete.
- `PARTIAL` — only part of the intended workflow is implemented.
- `DESIGNED_ONLY` — requirements/specification exist without a complete executable implementation.
- `RESEARCH_ONLY` — feasibility research only; no operational integration implied.
- `BLOCKED` — waiting for access, approval, compatible hardware, provider, or another dependency.
- `NOT_STARTED` — no meaningful implementation evidence found.

**Current integration caution (2026-12-27):** documentation reconciliation and multiple feature PRs are still in progress. Draft PRs are not part of `main` until merged. Confirm the current PR and CI state before relying on candidate code. The exact production deployment and live Supabase migration state must be checked separately.

## Architecture at a glance

| Layer | Responsibility |
| --- | --- |
| GERSA Internet Space | Web interface, accounts, workspaces, projects, files, and member experience. |
| GERSA One Brain | Sole task orchestrator: understands intent, plans, selects bounded capabilities, and coordinates execution. |
| GERSA Defense | Independent policy, authorization, risk, approval, audit, operation, failure, and recovery authority. |
| Specialist Registry / Engines | Reusable role instructions and bounded chat, image, video, file, research, coding, and creation capabilities. |
| Providers | Optional model/runtime adapters selected under capability, privacy, availability, quota, and cost rules. |
| Knowledge & Memory | Permission-aware, source-tracked knowledge and consent-governed user memory. |
| Local Studio | Optional secured local bridge for Ollama, hardware discovery, local files, and local execution. |
| Optional Compute | Approval- and quota-controlled temporary compute; never assume free GPU access or guaranteed capacity. |

### Core architecture rules

1. One Brain is the only task orchestrator. Do not create competing routers in pages or endpoint handlers.
2. GERSA Defense independently enforces authorization. Model confidence is never permission.
3. Every capability has explicit input/output contracts, validation, limits, errors, cost/resource policy, tests, and status.
4. Unknown outcomes remain `UNKNOWN` until reconciled. A timeout does not prove an operation failed; cancellation is not complete until confirmed.
5. Hardware inspection is read-only first. Downloads, installation, drivers, services, system/security changes, paid resources, and external side effects require specific approval.
6. No production secrets/configuration changes, live migrations, merges, or production deployments without separate explicit approval.
7. Preserve working code and user data. Prefer small additive changes, isolated branches, tests, and draft PRs.

## Product scope

The complete scope is defined in the master blueprint. Major capability families include:

- Public website, authentication, responsive member workspace, navigation, and account-scoped data.
- One Brain orchestration, provider/capability registry, cost-aware routing, and honest capability reporting.
- GERSA Defense: evidence, risk, authorization, approval binding, operation lifecycle, audit, idempotency, failure reconciliation, and recovery.
- Chat, conversation history, My Files, projects, image generation, Story & Scene / Drama creation, video workflows, research, coding, documents, and data tools.
- Filipino-first and multilingual language understanding, Filipino-English dictionary, reviewed persistent knowledge, and consent-governed memory.
- GERSA Local Studio with Ollama, resource monitoring, SQLite operation records, safe local API, and recovery.
- Read-only automatic hardware detection and compatibility-gated Smart Installer; optional ComfyUI only on compatible hardware.
- Optional Google Colab / temporary cloud compute under explicit approval, quotas, job contracts, artifact validation, and cost ceilings.
- Kimi K3 disk-streaming is research-only until independently validated on actual hardware and repeatable benchmarks.
- Specialist Registry roles are bounded instruction profiles, not autonomous agents with independent authority.
- Global Language & Creation Engine: natural-language creation for non-programmers across writing, software, image, video, audio, documents, data, design, engineering concepts, and authorized automation—with safety and professional-review limits.

## Technology and repository

- React 18 + Vite 6
- Supabase JS for authentication/data access
- Cloudflare Pages and Pages Functions
- Vitest for automated tests
- Wrangler for local Pages runtime and deployment tooling

Primary code areas:
- `src/` — frontend application and UI.
- `functions/` — Cloudflare Pages API routes and server-side helpers.
- `supabase/` — schema and ordered SQL migrations.
- `tests/` — automated tests (some tests may also be colocated with modules).
- `.github/workflows/` — CI and guarded preview/deployment workflows.
- `scripts/` — build/deployment and repository utilities.
- `docs/` — canonical blueprint, status, architecture, audits, and operational guides.

Do not move existing files without first checking import paths, route discovery, tests, migration order, and deployment behavior. Follow [Repository File Governance](docs/GERSA_REPOSITORY_FILE_GOVERNANCE.md).

## Local development

Requirements: Node.js 20+, npm, Git. Cloudflare Pages Functions and authenticated API flows also require valid local Supabase/provider configuration.

```bash
npm install
cp .env.example .env
cp .dev.vars.example .dev.vars
```

Set only local development values:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (publishable/legacy anon key only)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- Provider keys only for providers explicitly enabled in the local environment.

Run the frontend alone:

```bash
npm run dev
```

Run the frontend with Cloudflare Pages Functions:

```bash
npm run dev:pages
```

`npm run dev` does not serve Pages Functions. `npm run dev:pages` builds first and runs Wrangler Pages locally; it requires valid local configuration for authenticated server-backed flows. Local image generation requires a Workers AI binding and is not enabled by default.

## Verification

Run the scripts defined by the current `package.json`:

```bash
npm test
npm run build
npm audit --audit-level=high
```

Do not assume a script exists unless it is present in `package.json`. The required release checks depend on the changed area and may also include API contract tests, Supabase RLS/migration checks, security checks, browser acceptance, failure/recovery tests, and preview deployment verification.

A passing test suite or build is not proof that login, Storage, RLS, AI provider credentials, all member journeys, mobile layouts, or production deployment work. Record what was actually tested, on which branch/commit/environment, and what remains blocked or untested.

## Supabase and migrations — safety first

For a new isolated development/test project:
1. Create or select a dedicated non-production Supabase project.
2. Configure local environment values using the publishable/anon key only.
3. Review `supabase/schema.sql` and every migration in filename order.
4. Apply migrations only to the intended development/test database and verify resulting tables, policies, and Storage configuration.
5. Keep email confirmation and private per-user Storage policies enabled.

**Never apply migrations to the live production project as part of routine setup.** Production migration requires a separate approval for the exact migration, a reviewed backup/rollback plan, and a verified target project. Never make the personal Storage bucket public to work around access errors. Never expose a `service_role` key, database password, or private provider key in browser code or a `VITE_` variable.

## Cloudflare and provider configuration

The project uses `wrangler.jsonc` as the Pages Functions configuration source. Vite browser settings must be present in the environment that runs `npm run build`; Wrangler runtime vars and Pages encrypted secrets do not automatically populate Vite's build process.

Follow the existing GitHub Actions environment separation and deployment gates. Preview build credentials must not include a Cloudflare deployment token. Deployment enable flags must remain disabled until the environment and duplicate-deployment safeguards are verified. Do not change Cloudflare production settings or deploy production without explicit approval.

Provider key presence is not permission to use that provider. Member-facing provider selection must follow the current provider allowlist and One Brain cost/privacy policy. Do not activate OpenAI, Anthropic, Groq, Gemini, Workers AI, or any paid API merely because a key or adapter exists. No paid plan, credit purchase, auto-reload, or billable compute without explicit approval.

## Recommended development workflow

1. Read this README and the master blueprint.
2. Read the current implementation-status ledger and relevant feature spec.
3. Inspect `main`, open PRs, changed-file overlap, migrations, and CI before editing.
4. Make one coherent change on an isolated feature branch.
5. Add tests with the change; run tests and build.
6. Review the full diff for duplicate logic, broken imports, security regressions, secrets, and migration risk.
7. Open a draft PR with evidence, blockers, migration impact, and rollback notes.
8. Re-test the preview and relevant user journeys before requesting merge.
9. Merge, production migration, settings changes, and deployment each require their own explicit approval.

## Documentation map

- [Complete Master Blueprint](docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md) — canonical product, architecture, security, and delivery requirements.
- [Implementation Status](docs/GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md) — current evidence-based implementation ledger.
- [Repository File Governance](docs/GERSA_REPOSITORY_FILE_GOVERNANCE.md) — folder responsibilities, ownership, naming, and safe refactoring rules.
- [Documentation Index](docs/README.md) — all maintained architecture, audit, and operational documents.

