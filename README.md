# GERSA Internet Space

GERSA Internet Space is a React + Vite web workspace with Supabase authentication and modular features including GERSA AI, Story & Scene Creator, AI Studio, and My Files. Some server-backed features require their Cloudflare and Supabase resources to be configured before they can operate.

## Requirements

- Node.js 20 or newer
- Git and a GitHub account
- Cloudflare Pages account
- Supabase project

## 1. Local development

```bash
npm install
cp .env.example .env
npm run dev:pages
```

Set the browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values in `.env`. For local Pages Functions, copy `.dev.vars.example` to `.dev.vars` and set the matching server-side Supabase values and any AI provider keys you use. `npm run dev:pages` builds the frontend and starts the site together with `functions/` under Wrangler; it requires working Supabase credentials and provider keys for authenticated API calls. Wrangler serves the Functions locally; local image generation is not enabled by default.

Use `npm run dev` only when you need the Vite frontend by itself; that command does not serve the `/api` Pages Functions. Local image generation needs a configured Workers AI binding and is not enabled by default in Wrangler.

## 2. Supabase setup

1. Create a project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and anon/publishable key.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your local `.env`.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.
5. Apply every SQL migration in `supabase/migrations/` in filename order. This creates the Drama Creator tables, private Storage bucket and policies, and server-side AI usage limits.
6. In Authentication → URL Configuration, add `http://localhost:8788/**` and your deployed Pages URL to the allowed redirect URLs.
7. Keep email confirmation enabled for a public website.

The Storage migration creates a private `gersa-personal-storage` bucket with a 50 MB limit and per-user access policies. Do not make the bucket public as a workaround.

## 3. Cloudflare Pages configuration

Connect the GitHub repository to Cloudflare Pages and configure:

- Build command: `npm run build`
- Build output directory: `dist`

This project has a `wrangler.jsonc` with `pages_build_output_dir`, so Cloudflare treats that file as the source of truth for Pages Functions configuration. The Pages dashboard notice is expected: ordinary Function variables are managed through Wrangler, while encrypted Secrets can still be managed in the dashboard. Cloudflare documents Wrangler `vars` as Function bindings; they do not populate the separate `npm run build` process that Vite uses. Pages encrypted Secrets are available to Functions through `env`, not to Vite at build time.

### Vite build-time Supabase settings

The frontend needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the environment of the process that runs `npm run build`. With this Wrangler-managed project, Wrangler runtime `vars` and encrypted Pages Secrets do not provide values to Vite. The deployment workflows build the frontend in GitHub Actions and upload the `dist` output to the existing Pages project with Wrangler.

### GitHub Actions setup

Create these GitHub Actions environments under **Repository Settings → Environments**. Store values as environment secrets and use separate Supabase project credentials for Production and Preview where applicable:

| Environment | Required secrets |
| --- | --- |
| `production` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| `preview-build` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` only |
| `preview` | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` only |

The extra `preview-build` environment is intentional: pull-request code builds with the browser-public Supabase settings but never receives the Cloudflare deployment token. The preview deployment runs in a separate `workflow_run` workflow defined on the default branch and downloads the successful build artifact. Only same-repository, non-draft pull requests targeting `main` are eligible; fork PRs do not receive environment secrets or Pages deployments.

Create two repository Actions variables under **Repository Settings → Secrets and variables → Actions → Variables**:

- `CLOUDFLARE_PREVIEW_DEPLOY_ENABLED`
- `CLOUDFLARE_PRODUCTION_DEPLOY_ENABLED`

Leave both unset or set to anything other than `true` during initial setup. Preview and production deployment jobs remain disabled until their corresponding variable is explicitly set to the exact string `true`. This prevents a production deployment when the workflow is first merged.

Create a Cloudflare API token with **Account → Cloudflare Pages → Edit** permission and copy the Cloudflare account ID from the account dashboard. Add both values to each environment that lists them above. The account ID is stored as a secret as requested. Do not put either value in source code or print them in logs. The Vite Supabase values are intentionally embedded in the built client bundle; use only the publishable/legacy anon key, never the `service_role` key.

### Stop duplicate Cloudflare Git deployments

Before enabling either Actions variable, pause Cloudflare's existing Git-triggered deployments. In the Cloudflare dashboard, open the Pages project and go to **Settings → Build → Branch control**:

1. Turn off **Enable automatic production branch deployments**.
2. Set **Preview branch** to **None (Disable automatic branch deployments)**.

Cloudflare documents that an existing Git-integrated Pages project can continue receiving deployments through `wrangler pages deploy` after automatic Git deployments are disabled. The Actions workflows use this supported method, the existing project name, the production branch `main`, and the repository's `wrangler.jsonc`; the preview deployment includes the PR's `functions/` source and built `dist/` assets. Do not set the enable variables to `true` until Cloudflare Git deployments are paused and the relevant GitHub environment secrets are present.

### Deployment behavior

- `.github/workflows/pages-preview-build.yml` runs the audit, tests, and build for eligible PR changes and uploads a short-lived artifact. It has no Cloudflare API token.
- `.github/workflows/pages-deploy.yml` deploys a successful eligible preview artifact and deploys a successful `main` push only after the existing CI workflow passes. Separate concurrency groups serialize Production and Preview deployments; superseded preview builds are cancelled before upload.
- `scripts/deploy-pages.mjs` masks configured values from Wrangler output, fails on missing configuration/build output or unsuccessful deploys, extracts the deployment URL, retries an HTTP health check, and writes the verified URL/status to the Actions step summary.
- The default `CLOUDFLARE_*_DEPLOY_ENABLED` variables are unset, so the first merge of these workflow files does not deploy Production. The owner must explicitly enable deployments only after completing the Cloudflare and GitHub setup above.

### Pages Functions runtime configuration

In the Cloudflare Pages project, open **Settings → Variables and Secrets**. For **both Production and Preview**, add the following names as **encrypted Secrets**, with values for the corresponding environment. These are separate from GitHub Actions build/deployment secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- For each enabled provider, its API key: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, and/or `ANTHROPIC_API_KEY`

These are read by Pages Functions from `env`. Set them separately for Production and Preview; changes apply to the relevant Pages Functions runtime and do not need to be provided to the Vite build. Do not expose AI provider keys to Vite or commit them.

Non-secret runtime values can be declared under the Wrangler `vars` key. A top-level `vars` applies across environments and does not replace the existing top-level Workers AI binding. Pages Wrangler environment overrides are not Workers environment inheritance: if adding an `env.production` or `env.preview` override for non-inheritable configuration such as `vars`, repeat all required non-inheritable bindings there, including the `AI` binding, or deployment validation can fail. The project keeps its current AI binding unchanged and uses separately scoped encrypted Secrets for the Supabase runtime values instead.

Cloudflare references: [Pages build environment variables](https://developers.cloudflare.com/pages/configuration/build-configuration/#environment-variables), [Pages Wrangler configuration and source of truth](https://developers.cloudflare.com/pages/functions/wrangler-configuration/#source-of-truth), [Pages Function secrets](https://developers.cloudflare.com/pages/functions/bindings/#secrets), [disabling automatic Git deployments](https://developers.cloudflare.com/pages/configuration/git-integration/#disable-automatic-deployments), and [Direct Upload with Wrangler](https://developers.cloudflare.com/pages/get-started/direct-upload/#wrangler-cli).

After deployment, add the exact `*.pages.dev` URL to Supabase Authentication → URL Configuration as the Site URL and an allowed Redirect URL.

## 4. Environment file safety

- Copy `.env.example` to `.env` and `.dev.vars.example` to `.dev.vars`; replace placeholders locally.
- Never commit `.env`, `.dev.vars`, or any file containing real credentials.
- The Supabase anon/publishable key is designed for browser use; database and Storage security depend on correct RLS policies.
- Never expose a Supabase `service_role` key, database password, or private AI provider key in frontend source or any `VITE_` variable.
- If a real secret is ever committed or exposed, rotate it at its provider and review the repository history.

## 5. Verification

```bash
npm test
npm run build
npm audit --audit-level=high
```

The verification workflow runs dependency auditing, tests, and the production build on pushes and pull requests targeting `main`. Deployment verification is performed by the deployment workflow after an actual upload; local tests use a mocked Wrangler command and mocked HTTP response and do not constitute a real Cloudflare deployment.

## Free-tier and production readiness

Cloudflare, Supabase, and AI provider free tiers have limits and can change. AI requests can incur usage charges depending on provider and plan. A database-backed server-side quota limits each signed-in account to 30 chat, 5 image, and 3 drama-generation requests per hour; adjust the values in the AI usage migration only after estimating provider costs. Add abuse monitoring, privacy/terms documentation, and operational monitoring before inviting a large public audience. A successful frontend build alone does not verify deployed API configuration or end-to-end production behavior.


## GERSA Documentation

See the [documentation index](docs/README.md) for the consolidated master blueprint, repository-grounded audit, architecture, roadmap, security guidance, and development rules.

---

## Verified implementation baseline — repository audit

**Audit basis:** repository code and tests documented in the 2026-12-16 implementation-status audit for PR #93, plus direct review of open PRs #94 and #95 on 2026-12-17. These checks mean code/schema/workflow was found in the reviewed branches. They do **not** mean the feature is live in production. A checked item below is not a deployment claim.

### Existing foundations verified in repository

- [x] React + Vite application and signed-in workspace shell exist.
- [x] Supabase browser client and sign-up/sign-in/session restoration/sign-out flows exist in code.
- [x] Profiles table, owner-scoped RLS policies, and Auth-user trigger exist in schema.
- [x] Cloudflare Pages Functions backend exists.
- [x] Authenticated chat, image, and Drama generation API routes exist.
- [x] Gemini, Groq, OpenAI, and Anthropic server-side provider adapters exist.
- [x] Bounded GERSA One Brain core/planner/capability routing is connected to the chat API in the PR #93 integration baseline.
- [x] Input Understanding Engine V3 has a bounded English/Filipino/Taglish baseline connected to One Brain.
- [x] Persistent conversation/message schema and bounded recent-history UI exist.
- [x] Private Personal Storage foundation exists: private bucket, owner policies, uploads/downloads/deletes, and generated-image saving.
- [x] Drama Creator foundation exists for structured story/project/character/scene generation and persistence.
- [x] Workers AI image-generation API handler exists with authentication and quota checks (live Pages binding and end-to-end generation still need verification).
- [x] Server-side request-count limits exist for chat, image, and Drama generation.
- [x] GitHub Actions CI workflow exists; PR #93's recorded run passed 64 test files / 520 tests, high-severity npm audit, and production build. This is historical evidence for that audited head, not a pass claim for PR #94 or #95.
- [x] Admin-only Self-Audit foundation exists in PR #93 with server-side trusted-role checks; authorized live admin acceptance test remains outstanding.
- [x] Existing image API and other existing API paths are preserved by the current Video Generator UI cleanup scope in PR #94.

### Partial, in progress, or awaiting live verification

- [ ] Login/OAuth, redirects, session refresh, and mobile login — code exists; complete live acceptance still needed.
- [ ] Profiles — schema foundation exists; full profile-management experience remains incomplete.
- [ ] Main dashboard and workspace navigation — partial; full blueprint surface is not complete.
- [ ] My Files — core private storage operations exist; trash/recovery, full metadata indexing, robust quotas, and all target workflows remain.
- [ ] One Brain — bounded orchestration exists; durable memory, knowledge/reasoning/learning engines, and full specialist orchestration remain.
- [ ] Smart AI Router — foundation and safety policy are in PR #95; CI and acceptance are not yet confirmed for its current integration-target PR.
- [ ] Image generation — handler exists; deployed binding, real generation, save/reopen, and live acceptance need testing.
- [ ] Story & Scene Creator — meaningful foundation exists; full production workflow and one-click render acceptance remain.
- [ ] Video Generator — PR #94 is open/draft; production-oriented workspace foundation exists, but no verified actual video-render engine is connected. Generate Video must remain unavailable until a real renderer passes an end-to-end test.
- [ ] Security Center — backend protections exist; complete member-facing security dashboard is not verified.
- [ ] Self-Audit — code foundation exists; real authorized administrator session has not been acceptance-tested.
- [ ] Cloudflare Pages deploy workflows — workflows exist but deployment gates/configuration and live deployment must be verified separately.
- [ ] Game Mod Creator — blueprint only; no implementation or build runner is claimed.

### Not implemented / future scope

- [ ] Actual in-GERSA video rendering with a verified free engine.
- [ ] Complete Image Studio and Audio Studio workspaces.
- [ ] Native speech-to-text, text-to-speech, and voice workflows.
- [ ] Durable consent-based long-term memory and source-tracked knowledge engine.
- [ ] Complete autonomous defensive security / firewall actions with rollback.
- [ ] PWA/offline/local inference and downloadable app.
- [ ] Full 309-AI catalog with individually verified access, capabilities, and terms.
- [ ] Wallet, credits, GCash/Maya, billing, and real-money transactions (not authorized; remain inactive).

### Current pull-request state (2026-12-17)

- [ ] PR [#94 — Video Generator foundation](https://github.com/louiegiegersabalino-prog/gersa-internet-space/pull/94): open, draft, unmerged; no real video renderer verified; latest reported CI was still running/not confirmed.
- [ ] PR [#95 — Smart AI Router foundation](https://github.com/louiegiegersabalino-prog/gersa-internet-space/pull/95): open, draft, unmerged; CI success not confirmed for its current target branch.
- [ ] No merge or production deployment is authorized by this README update.

**Status rule:** `[x]` = implementation/workflow/schema was verified in the audited repository or named PR scope; it is not proof of live production behavior. `[ ]` = incomplete, planned, or awaiting required verification. Every status must be re-audited when the target branch changes.

---

# GERSA MASTER DEVELOPMENT ROADMAP

This section is the main project-wide guide for development. It records the intended scope, sequence, boundaries, and completion rules for GERSA Internet Space. The detailed technical specifications remain in the linked documents under `docs/`.

## Project principles

1. GERSA Internet Space is the platform; GERSA One Brain is its central intelligence.
2. Workspaces are specialist tools orchestrated through One Brain. AI providers are engines behind the product, not separate product identities.
3. Audit the existing repository before changing code. Preserve working features and APIs.
4. Prefer additive, modular changes. Do not create duplicate workspaces for the same responsibility.
5. Free and open-source options come first, but every provider's price, quota, account eligibility, privacy terms, and production/multi-user permission must be verified.
6. Never activate a paid API, paid fallback, billing, or external transfer of private files without explicit owner/user approval.
7. Never expose secrets in frontend code, logs, commits, or `VITE_` variables.
8. Self-Audit is strictly administrator-only and must be protected by server-side authorization.
9. A prompt or scene planner is not an operational media renderer. Mark generation operational only after a real end-to-end output test.
10. Do not merge or deploy production changes without explicit approval.
11. Mark a task complete only when implementation and appropriate verification evidence exist.
12. Update this roadmap and the relevant technical documentation whenever scope or status changes.

## Master development sequence

### Phase 1 — Project foundation and documentation
- [ ] Confirm project vision, product identity, roles, and development rules.
- [ ] Maintain this README as the project entry point.
- [ ] Maintain the master blueprint and detailed subsystem documents.
- [ ] Maintain a development status register and change history.
- [ ] Audit the current repository and map every roadmap item to actual code, tests, and documentation.

### Phase 2 — Website, accounts, and data foundation
- [ ] Verify React/Vite application structure, navigation, shared components, and responsive layouts.
- [ ] Verify login, GitHub OAuth, sessions, logout, profiles, and protected routes.
- [ ] Verify Supabase schema and migration strategy.
- [ ] Verify per-user database access and Row Level Security (RLS).
- [ ] Verify private Storage buckets, file policies, backup, recovery, and deletion behavior.
- [ ] Verify production and preview environment configuration without exposing secrets.

### Phase 3 — GERSA One Brain core
- [ ] Build and verify the central request orchestrator.
- [ ] Connect the Input Understanding Engine (intent, language, context, entities, ambiguity, and clarification).
- [ ] Connect specialist engines through documented interfaces.
- [ ] Preserve conversation and project context appropriately.
- [ ] Distinguish facts, inference, and uncertainty; verify current claims and sources when needed.
- [ ] Apply truth, ethics, safety, consent, privacy, fairness, and harm-prevention rules.
- [ ] Prevent fabricated capabilities, sources, provider status, and test results.

### Phase 4 — AI provider registry and smart routing
- [ ] Maintain provider and model registries with capability metadata.
- [ ] Classify routes as permanent free, renewable, trial, paid, paused, or discontinued.
- [ ] Record official evidence, verification date, quotas, signup friction, API compatibility, privacy terms, and production permissions.
- [ ] Verify account-level access and zero-cost status before enabling a free route.
- [ ] Keep Gemini primary and Groq fallback where the configured account and model allow.
- [ ] Permit automatic fallback only for eligible recoverable errors and approved routes.
- [ ] Block paid or cost-unknown fallback unless explicitly approved.
- [ ] Add rate-limit handling, cooldowns, health checks, usage attribution, and safe logs.
- [ ] Never expose provider keys or private user content to an unapproved provider.

### Phase 5 — Main user workspaces
- [ ] **Overview:** unified One Brain chat, conversation history, recent work, and workspace access.
- [ ] **AI Studio:** same core chat experience as Overview, provider transparency, routing, and reliable error handling.
- [ ] **My Files:** private upload, organization, search, preview, download, rename, move, and delete.
- [ ] **Image Studio:** prompt understanding, references, generation/editing through verified image engines, and export.
- [ ] **Story & Scene Creator:** story, genre, characters, dialogue, scene order, duration, camera descriptions, and image prompts.
- [ ] **Video Generator:** actual video-production workspace, complete project handoff, reference management, render queue, progress, preview, timeline, audio synchronization, and export.
- [ ] **Audio Studio:** speech-to-text, text-to-speech, narration, sound, processing, synchronization, and export.
- [ ] **Game Mod Creator:** game/version/loader selection, mod planning and code, assets, project files, build instructions, validation, and downloadable output.
- [ ] Keep each workspace's responsibility clear and connect all of them through One Brain.

### Phase 6 — Security and administration
- [ ] Harden authentication, API routes, input validation, rate limits, and secret handling.
- [ ] Detect suspicious traffic and abuse; use proportionate temporary challenges/blocks where appropriate.
- [ ] Maintain security event/action logs and recovery or rollback paths.
- [ ] Verify RLS and authorization for every user-owned resource.
- [ ] Build GERSA Self-Audit as an administrator-only capability with server-side role checks.
- [ ] Audit frontend, backend, APIs, database, dependencies, security, AI routing, and roadmap compliance.
- [ ] Produce evidence-based reports and require approval before applying high-impact fixes.
- [ ] Never expose Self-Audit to ordinary members or grant admin access without explicit authorization.

### Phase 7 — Infrastructure and operations
- [ ] Verify Cloudflare Pages builds, Functions, environment bindings, deployment controls, and rollback.
- [ ] Verify Supabase authentication, database, storage, migrations, RLS, and quotas.
- [ ] Verify API validation, provider adapters, error responses, usage accounting, and regression tests.
- [ ] Monitor provider and infrastructure limits; prevent unexpected paid usage.
- [ ] Keep production and preview configuration isolated and secure.

### Phase 8 — Future capabilities
- [ ] Add voice input/output with clear user controls and consent.
- [ ] Evaluate PWA installation, service worker, offline workspace shell, and safe synchronization.
- [ ] Evaluate local inference only against actual device capabilities; do not assume a dedicated GPU.
- [ ] Maintain the AI/model catalog with verified capability and access labels.
- [ ] Expand toward the planned 309-AI catalog only as entries are individually verified; catalog presence must not imply integration.

### Phase 9 — Monetization (not active; requires separate approval)
- [ ] Design user wallet and task-based credits.
- [ ] Design server-side deductions only after successful, attributable usage.
- [ ] Design transaction ledger, refunds, reversals, quotas, and negative-balance protection.
- [ ] Evaluate GCash, Maya, and other payment methods.
- [ ] Design provider-cost accounting, platform margin, budget alerts, and admin-only financial reporting.
- [ ] Confirm infrastructure readiness, legal/compliance requirements, and owner approval before any real-money flow.
- [ ] Until then, do not activate payments, wallet charging, or paid provider routes.

### Phase 10 — Quality assurance and release
- [ ] Run relevant unit and integration tests.
- [ ] Test authentication, permissions, RLS, APIs, routing, and failure handling.
- [ ] Test image/video/audio generation with real connected engines before calling them operational.
- [ ] Test desktop and mobile layouts.
- [ ] Run dependency audit and production build.
- [ ] Review the complete diff and update documentation.
- [ ] Obtain explicit approval before merge.
- [ ] Obtain explicit approval before production deployment.
- [ ] Verify the deployed result and record evidence.

## Workspace boundaries

| Workspace | Primary responsibility | Not its responsibility |
| --- | --- | --- |
| Overview | Main One Brain entry point and unified chat | Separate duplicate AI system |
| AI Studio | Full AI conversation and specialist task access | A different or incompatible chat experience |
| My Files | Private user asset and document library | Public storage of private user files |
| Story & Scene Creator | Stories, characters, dialogue, scenes, prompts, references | Actual video rendering |
| Video Generator | Render orchestration, video generation, timeline, preview, export | Merely producing prompts or scene plans |
| Image Studio | Image generation, editing, references, export | Replacing/removing existing server APIs |
| Audio Studio | Speech, narration, sound, audio processing | Claiming unsupported voice capabilities |
| Game Mod Creator | Mod planning, source, assets, build and validation guidance | Claiming install-ready output without a successful build |
| Security Center | User-facing security controls and information | Exposing admin-only audit data |
| Self-Audit | Administrator-only system audit and reports | Ordinary member workspace |

## Status definitions

Use these labels consistently in issues, pull requests, reports, and this README:

- **Not started:** no implementation has been verified.
- **Planned:** scope is documented but implementation has not started.
- **In progress:** work exists but acceptance checks are incomplete.
- **Blocked:** work cannot proceed until a named dependency or decision is resolved.
- **Implemented — unverified:** code exists, but required tests or real-world checks are incomplete.
- **Verified:** acceptance criteria and relevant tests/evidence have passed.
- **Retired:** intentionally removed after checking dependencies and documenting the reason.

Do not use a checked checkbox as proof of production deployment. Record implementation, test, and deployment status separately.

## Current work register

The following are known workstreams from the development history. Their current branch, commit, CI, and merge status must be rechecked before any action; historical notes are not proof of present status.

- [ ] **Video Generator foundation — PR #94:** review current CI and implementation; verify the real rendering engine separately. No production renderer is assumed connected.
- [ ] **One Brain Smart AI Router — PR #95:** review current CI, routing behavior, provider terms, and multi-user safety. Documentation/registry foundations do not mean every provider is approved for automatic routing.
- [ ] **Game Mod Creator:** requirements and architecture documentation exist; implementation and build validation remain separate work.
- [ ] **Master README/blueprint alignment:** keep the roadmap, documentation index, and subsystem specifications consistent.
- [ ] **Repository status audit:** map all roadmap items to current files, tests, open PRs, and deployed behavior.

## Permanent change and release checklist

Before editing:
- [ ] Identify the exact feature and roadmap item.
- [ ] Inspect existing implementation, dependencies, tests, and open PRs.
- [ ] Record what must be preserved and what is out of scope.
- [ ] Confirm that the proposed approach does not introduce unapproved costs or data sharing.

Before marking complete:
- [ ] Confirm the implementation exists in the intended branch.
- [ ] Run relevant tests and build checks.
- [ ] Verify permissions, privacy, and failure behavior.
- [ ] Confirm no existing feature/API was unintentionally removed.
- [ ] Update this README and the detailed documentation.
- [ ] Record commit/PR and verification evidence.

Before release:
- [ ] Review CI and the complete change set.
- [ ] Obtain explicit owner approval to merge.
- [ ] Obtain explicit owner approval to deploy production.
- [ ] Verify the live deployment and record the result.

**Guiding architecture:** GERSA Internet Space is the platform. GERSA One Brain is the central intelligence. Workspaces are specialist tools. AI providers are the engines behind them. Truth, safety, privacy, security, and cost protection apply across the entire system.


---

## Complete technical blueprint — consolidated specification

The complete consolidated master blueprint is reproduced below so this README contains both the project guide and the detailed architecture/roadmap/security specification. The source document remains [docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md](docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md). Historical audit snapshots inside the blueprint retain their dates and branch scope; use the verified implementation baseline above for current status.

<details>
<summary>Open the complete GERSA master blueprint (all parts)</summary>

# GERSA — COMPLETE MASTER BLUEPRINT & ALL-IN-ONE DOCUMENTATION

> **Single-File Consolidated Edition**  
> All GERSA architecture, repository audit, module inventory, roadmap, security, infrastructure, and engineering rules combined into **one file** for effortless copying and single-source-of-truth governance.



> **UPSTREAM REPOSITORY RECONCILIATION — READ THIS FIRST (2026-12-11)**  
> This consolidated document was originally generated inside a separate Gemini baseline workspace. Its original Part 1 audit and any statements explicitly describing that workspace are a historical audit of that starter template, **not** an audit of the real GERSA GitHub repository. The actual upstream repository was subsequently inspected at `louiegiegersabalino-prog/gersa-internet-space`, branch `main`, commit `77f3b6616fe7feb81d9e8b3e1b99b61a93baa70`. The repository-grounded status matrix in **Part 7** supersedes earlier workspace-only status labels wherever they conflict. Do not use the uploaded Gemini starter files (`App.tsx`, `main.tsx`, `index.css`, and its `react-example` package manifest) to replace upstream application files.

---

## Master Index & Reading Order

1. [PART 1: REPOSITORY AUDIT & MODULE INVENTORY](#part-1-repository-audit-module-inventory)
2. [PART 2: GERSA MASTER DEVELOPMENT BLUEPRINT](#part-2-gersa-master-development-blueprint)
3. [PART 3: GERSA SYSTEM ARCHITECTURE](#part-3-gersa-system-architecture)
4. [PART 4: GERSA DEVELOPMENT ROADMAP](#part-4-gersa-development-roadmap)
5. [PART 5: GERSA SECURITY & INFRASTRUCTURE ARCHITECTURE](#part-5-gersa-security-infrastructure-architecture)
6. [PART 6: GERSA PERMANENT DEVELOPMENT RULES & GOVERNANCE](#part-6-gersa-permanent-development-rules-governance)

---

<a id="part-1-repository-audit-module-inventory"></a>

# PART 1: REPOSITORY AUDIT & MODULE INVENTORY

# GERSA — Complete Repository Audit & Module Inventory

> **Audit Date**: 2026-12-11  
> **Audit Method**: Direct inspection of every file, directory, configuration, dependency, and VCS state in the current workspace (`/app/applet`).  
> **Classification Rule**: No system is marked complete based on filenames, package entries, or planned documentation. Only executed, verified code counts as implemented.

---

## 1. Classification Scale

| Code | Classification | Definition |
| :---: | :--- | :--- |
| **1** | **Implemented and verified** | Code exists, builds cleanly, passes automated/integration verification, and enforces required security boundaries. |
| **2** | **Implemented but not fully verified** | Code exists and compiles, but lacks sufficient automated tests, security validation, or end-to-end runtime verification. |
| **3** | **Partially implemented** | Scaffold or subset of required features exists; core workflows or persistence remain incomplete. |
| **4** | **Designed but not implemented** | Specification and architectural contracts exist (in `docs/`), with no executable code in the repository yet. |
| **5** | **Missing** | Required system has neither executable code nor pre-existing repository implementation in the inspected workspace. |
| **6** | **Requires investigation** | Referenced in external infrastructure/mission brief (e.g., GitHub/Cloudflare/Supabase upstream repo) but absent from this workspace; must be audited once upstream repo is attached. |

---

## 2. Inspected Workspace File Inventory (Ground Truth)

Before authoring `docs/` and `README.md`, the workspace contained **10 files** (plus `bun.lock` and `node_modules/`), and **no `.git` directory**:

| File Path | Inspected Purpose & Contents | Audit Notes |
| :--- | :--- | :--- |
| `package.json` | Vite + React 19 + Tailwind CSS v4 + TypeScript 7 (`react-example` v`0.0.0`). Includes `@google/genai`, `express`, `dotenv`, `lucide-react`, `motion`. | Starter template only. No Supabase SDK (`@supabase/supabase-js`), no Wrangler (`wrangler`), no test runner (`vitest`/`playwright`). |
| `vite.config.ts` | Standard Vite React + Tailwind v4 config with `copy-unbundled-src-assets` build hook and `@` path alias. | Intact starter config; no Cloudflare Pages plugin or API proxy configured. |
| `tsconfig.json` | `ES2022`, `react-jsx`, `noEmit: true`, `allowImportingTsExtensions: true`. | Standard starter TypeScript config. |
| `index.html` | Placeholder HTML entry (`My Google AI Studio App`). | Placeholder title/meta; no GERSA branding or CSP headers. |
| `metadata.json` | Empty name/description; `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`. | Platform starter metadata. |
| `.env.example` | Documents `GEMINI_API_KEY` and `APP_URL`. | Contains zero Supabase or Cloudflare environment variables. |
| `.gitignore` | Basic ignore rules. | Starter ignore file. |
| `src/main.tsx` | Mounts `<App />` to `#root`. | Starter entry point. |
| `src/App.tsx` | Returns empty `<div></div>`. | No GERSA UI, routing, auth, or components exist yet. |
| `src/index.css` | Single line `@import "tailwindcss";`. | No design tokens or GERSA theme yet. |
| *(Git / CI / Infra)* | `.git/`, `.github/workflows/`, `wrangler.toml`, `functions/`, `supabase/`, `tests/` | **None exist in this workspace.** |

---

## 3. Complete Subsystem Audit & Status Matrix

> **Important Context**: Because this workspace is an unlinked starter template rather than a cloned upstream GERSA GitHub repository, any pre-existing production deployment on GitHub / Cloudflare Pages / Supabase could not be directly inspected here and is noted as **5 (Missing in workspace) / 6 (Requires investigation in external upstream repo)**.

| # | Ecosystem System | Status Code | Status Label | Inspected Evidence & Gaps |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Base Frontend Build Toolchain** | **2** | Implemented but not fully verified | Vite 8 + React 19 + TypeScript + Tailwind v4 starter exists in `package.json` and `vite.config.ts`; not yet verified with GERSA modules or test suite. |
| **2** | **Existing Application Architecture & GERSA Internet Space Shell** | **4 / 5** | Designed (in blueprint) / Missing (in code) | `src/App.tsx` is an empty `<div></div>`. Public site, auth screens, dashboard, navigation shell, and module registry are absent. |
| **3** | **Backend APIs & Cloudflare Pages Functions** | **5 / 6** | Missing in workspace / Requires investigation | No `functions/` directory, no `wrangler.toml`, and no Express `server.ts` routes exist in workspace. (`express` is listed in `package.json` unused.) |
| **4** | **Supabase Database Schema, Migrations & RLS** | **5 / 6** | Missing in workspace / Requires investigation | No `supabase/` directory, no SQL migrations, no RLS policies, and no `@supabase/supabase-js` dependency present. |
| **5** | **Authentication & Authorization** | **5 / 6** | Missing in workspace / Requires investigation | No login, registration, session guard, JWT verification, or RBAC code present. |
| **6** | **AI Provider Integrations** | **3 / 5** | Dependency declared only / Runtime missing | `@google/genai` is installed in `package.json` and `GEMINI_API_KEY` is in `.env.example`, but zero client/server AI integration code exists. |
| **7** | **GERSA One Brain (Independent AI Engine)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | Input Understanding, One Brain Core, Memory Engine, Knowledge Engine, Reasoning Engine, and Learning Engine do not exist in code. |
| **8** | **Persistent Conversation & Memory System** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No `conversations`, `messages`, or `user_memories` schemas, endpoints, pagination, or UI exist. |
| **9** | **Language Detection & Dictionary System** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No language detector, dictionary tables, candidate staging, confidence scorer, or versioning exists. |
| **10** | **GERSA Personal Storage (`Images`, `Documents`, `Videos`, `Folders`)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No storage tables, signed upload/download endpoints, category filters, previews, or trash/recovery workflows exist. |
| **11** | **GERSA AI Studio & Applications** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No AI Chat, Writing, Image, Document, Research, Coding, Knowledge, or Automation app modules exist. |
| **12** | **GERSA Professional AI Video Generator** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No Story Bible, Lore Bible, character consistency, scene/shot planner, timeline assembly, or render job pipeline exists. |
| **13** | **Project Management (`My Projects`)** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No project CRUD, asset linking, or project workspace exists. |
| **14** | **Security Center & Security Controls** | **4 / 5** | Designed (in blueprint) / Missing (in code) | No session audit log UI, rate limiter, upload magic-byte validator, or CSP/security headers implemented. |
| **15** | **GitHub Actions & Deployment Workflows** | **5 / 6** | Missing in workspace / Requires investigation | No `.git` history, no `.github/workflows/`, and no Cloudflare Preview/Production deployment config in this workspace. |
| **16** | **Tests & Validation Tooling** | **3** | Partially implemented (typecheck only) | `npm run lint` runs `tsc --noEmit` and `npm run build` runs `vite build`. No unit tests (Vitest), API contract tests, RLS tests, or E2E tests (Playwright) exist. |
| **17** | **Future Compute, Hardware Research & AIPRO OS** | **4** | Designed (Research/Vision Only) | Strictly architectural/research concepts documented in `GERSA_MASTER_DEVELOPMENT_BLUEPRINT.md`; unvalidated hardware concepts are explicitly non-shipping. |

---

## 4. Immediate Reconciliation Action Before Coding

If an external GERSA GitHub repository already exists with Cloudflare Pages Functions, Supabase migrations, or frontend pages:
1. **Re-audit the upstream repository** by importing/cloning it before running Phase 1 tasks so existing production code, bindings, and database records are preserved without duplication.
2. **Update this table** with verified status codes (`1`–`3`) for any systems confirmed running in that upstream repository.
3. If starting greenfield from this workspace, begin strictly at **Phase 0** in [`GERSA_DEVELOPMENT_ROADMAP.md`](#part-4-gersa-development-roadmap).

---

<a id="part-2-gersa-master-development-blueprint"></a>

# PART 2: GERSA MASTER DEVELOPMENT BLUEPRINT

# GERSA — Complete Master Development Blueprint

> **Document Status**: Canonical Master Specification  
> **Scope**: End-to-End GERSA Ecosystem (Web Platform, One Brain AI, Language/Dictionary, Memory, Personal Storage, AI Studio, Professional AI Video Generator, Future Compute, Hardware Research, AIPRO OS, Business Model)  
> **Ground-Truth Disclaimer**: Every architectural claim below explicitly separates **current verified workspace state** from **planned target architecture**. Never represent planned subsystems as implemented until code, schemas, and automated tests are verified.

---

## Table of Contents

1. [Executive Mission & Audit Summary](#1-executive-mission--audit-summary)
2. [GERSA Master Architecture Principles](#2-gersa-master-architecture-principles)
3. [GERSA Internet Space (Main Platform)](#3-gersa-internet-space-main-platform)
4. [GERSA One Brain (Independent AI Architecture)](#4-gersa-one-brain-independent-ai-architecture)
5. [Language and Dictionary System](#5-language-and-dictionary-system)
6. [Persistent Conversation and Memory](#6-persistent-conversation-and-memory)
7. [GERSA Personal Storage](#7-gersa-personal-storage)
8. [GERSA AI Studio and Applications](#8-gersa-ai-studio-and-applications)
9. [GERSA Professional AI Video Generator](#9-gersa-professional-ai-video-generator)
10. [Future Computing Infrastructure](#10-future-computing-infrastructure)
11. [GERSA Hardware Research](#11-gersa-hardware-research)
12. [AIPRO OS Vision](#12-aipro-os-vision)
13. [GERSA Business and Monetization](#13-gersa-business-and-monetization)

---

## 1. Executive Mission & Audit Summary

GERSA is designed as a cohesive, free-first, privacy-respecting digital ecosystem centered around **GERSA Internet Space**, powered by **GERSA One Brain**, backed by **GERSA Personal Storage**, and expandable across web applications, creative production pipelines, distributed compute, and future **AIPRO OS** and hardware research.

### Current Workspace Ground-Truth Finding

An exhaustive inspection of the current workspace (`/app/applet`) confirms:

- **What exists right now**: Only a baseline Vite + React + TypeScript starter template (`package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `metadata.json`, `.env.example`, `.gitignore`, `bun.lock`, `src/App.tsx`, `src/main.tsx`, `src/index.css`).
- **What is absent in this workspace**: There is no `.git` repository or GitHub remote attached here, no `.github/workflows/`, no `wrangler.toml` or `functions/` (Cloudflare Pages Functions), no `supabase/` migrations or RLS SQL definitions, no authentication flows, no AI Studio or One Brain runtime code, and no automated test suite.
- **Implication for development**: If an upstream GERSA repository exists externally (e.g., on GitHub with Cloudflare Pages and Supabase bindings), it has **not yet been imported** into this workspace. All GERSA domain modules are therefore classified as **Missing** in this workspace (and **Requires investigation** relative to any external upstream repo) until inspected directly. See [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation) for the complete file-by-file and subsystem-by-subsystem audit.

---

## 2. GERSA Master Architecture Principles

Every module in GERSA must adhere to eight foundational engineering principles:

1. **Modular**: Domain capabilities (Auth, Storage, Chat, Memory, Dictionary, AI Studio Apps, Video Production) operate as cleanly bounded modules communicating through typed contracts—never tangled cross-imports.
2. **Upgradeable**: External AI providers, storage backends, and compute tiers sit behind adapter interfaces so GERSA can upgrade from third-party APIs to self-hosted **GERSA One Brain** models without rewriting frontend apps.
3. **Unified**: One account identity, one navigation shell, one Personal Storage graph, one Memory policy, and one design system across all of GERSA Internet Space.
4. **Independent**: External LLM, image, and video providers are strictly **optional integrations or fallback capabilities**, never permanent architectural lock-ins.
5. **Scalable**: Stateless edge compute (Cloudflare Pages Functions) + PostgreSQL/RLS (Supabase) + object storage scale horizontally from zero cost to multi-region production.
6. **Secure**: Zero-trust server boundaries, strict Row-Level Security (RLS), server-only secret storage, validated uploads, and explicit user consent for memory retention.
7. **Maintainable**: Monolithic modular architecture (avoiding premature microservice sprawl), strict TypeScript contracts, single source of truth for schemas, and mandatory automated checks.
8. **Free-First Where Practical**: Core platform capabilities must run on generous free tiers (Cloudflare Pages, Supabase free/low-tier, local/browser-assisted preprocessing) before introducing paid compute or commercial tiers.

For full system boundaries, API contracts, data ownership, and diagrams, see [`GERSA_SYSTEM_ARCHITECTURE.md`](#part-3-gersa-system-architecture).

---

## 3. GERSA Internet Space (Main Platform)

**GERSA Internet Space** is the unified web portal and application shell hosting public entry pages and authenticated member workspaces.

### 3.1 Core Platform Surfaces

| Surface | Route Namespace | Access Level | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Public Website** | `/`, `/about`, `/ecosystem`, `/roadmap`, `/legal/*` | Public | Brand narrative, ecosystem overview, transparent privacy/security disclosures, non-intrusive ad slots (future), entry CTAs. |
| **Registration & Login** | `/auth/login`, `/auth/register`, `/auth/reset`, `/auth/callback` | Public / Guest-only | Email/password & OAuth sign-in via Supabase Auth, email verification, password recovery, session bootstrap, rate-limited auth endpoints. |
| **Member Dashboard** | `/app` | Authenticated | Unified command overview: recent conversations, active projects, recent Personal Storage assets, quick-launch AI Studio tools, account storage quota. |
| **AI Studio** | `/app/studio`, `/app/studio/:toolId` | Authenticated | Modular workspace hosting AI Chat, Writing, Image, Video, Document Processing, Research, Coding, Knowledge, and Automation apps. |
| **My Files (Personal Storage)** | `/app/files`, `/app/files/:folderId` | Authenticated | Private file manager anchored on the four approved categories (`Images`, `Documents`, `Videos`, `Folders`), previews, metadata, search, trash/recovery. |
| **My Projects** | `/app/projects`, `/app/projects/:projectId` | Authenticated | Project containers linking conversations, Personal Storage folders, Story/Lore Bibles, Video Production pipelines, and coding/research artifacts. |
| **Security Center** | `/app/security` | Authenticated | Active sessions list & remote revocation, login audit log, connected OAuth providers, memory/privacy controls, data export & account deletion triggers. |
| **Settings** | `/app/settings` | Authenticated | Language preferences, AI tone/defaults, external provider fallback opt-ins, theme/accessibility preferences, notification settings. |
| **User Profile** | `/app/profile` | Authenticated | Display name, avatar (stored in Personal Storage), bio, preferred languages, regional formatting. |

### 3.2 Unified Navigation & Responsive Interface

- **Desktop Shell**: Persistent left navigation rail (`Dashboard`, `AI Studio`, `My Files`, `My Projects`, `Security Center`, `Settings`, `Profile`), top contextual bar (global search, active project switcher, storage indicator, quick capture), and main workspace viewport.
- **Mobile & Tablet Shell**: Collapsible bottom navigation bar for primary destinations (`Dashboard`, `Studio`, `Files`, `Projects`) + slide-over drawer for secondary surfaces (`Security`, `Settings`, `Profile`).
- **Accessibility & Performance**: Semantic landmarks, keyboard-first navigation, lazy-loaded route bundles per AI Studio module so unused tools never bloat initial load.

### 3.3 Extensible Module Registration Contract (Future Modules)

New platform modules must be added **without modifying core shell routing logic or breaking existing modules**:

1. **Module Manifest**: Each module exports a typed `GersaModuleManifest` declaring `id`, `name`, `category` (`core` | `studio` | `utility` | `experimental`), `routeBase`, `requiredCapabilities`, `permissions`, `icon`, and lazy React entrypoint.
2. **Capability Gates**: Modules declare required backend endpoints and feature flags. If a backend dependency is unconfigured (e.g., an external video provider key is absent), the module gracefully renders an informative capability state rather than crashing the shell.
3. **Isolated Data Namespaces**: Modules interact with Storage, Projects, Memory, and One Brain exclusively through shared core SDK hooks (`useStorage`, `useProjects`, `useBrainClient`), never direct raw DB queries to another module's tables.

---

## 4. GERSA One Brain (Independent AI Architecture)

> **Current implementation clarification (2026-12-15):** A bounded GERSA One Brain orchestration layer is now implemented and connected to `/api/chat` in PR #87: Input Understanding V3 baseline analysis, capability routing/planning, capability registry, Gemini/Groq text execution, authenticated Workers AI image generation, conditional Brave Search research, and video-prompt/manual Meta AI handoff. This is **not** the full target architecture below: native inference, durable long-term memory, full knowledge/reasoning/learning engines, universal multilingual support, and native video/audio/document/3D rendering remain future work. External providers remain execution adapters, not GERSA's product identity. See Part 7 for the verified implementation matrix.

```
User Input (Text / Voice / File Ref)
        │
        ▼
┌──────────────────────────────────────────┐
│ 1. INPUT UNDERSTANDING ENGINE            │
│  • Language ID  • Normalization          │
│  • Typo Repair  • Intent & Entities      │
│  • Context Extraction                    │
└───────────────────┬──────────────────────┘
                    │ NormalizedEnvelope
                    ▼
┌──────────────────────────────────────────┐
│ 2. ONE BRAIN CORE (Orchestrator)         │
│  • Policy & Auth Gate                    │
│  • Context Budget Assembly               │
│  • Execution Mode Selection:             │
│    [Native GERSA Engine | Fallback LLM]  │
└──────┬──────────────┬─────────────┬──────┘
       │              │             │
       ▼              ▼             ▼
┌────────────┐ ┌────────────┐ ┌────────────┐
│ 3. MEMORY  │ │4. KNOWLEDGE│ │5. REASONING│
│   ENGINE   │ │   ENGINE   │ │   ENGINE   │
│ • Working  │ │ • Ingested │ │ • Plan     │
│ • Session  │ │ • Indexed  │ │ • Decompose│
│ • User     │ │ • Cited    │ │ • Tool Use │
└──────┬─────┘ └──────┬─────┘ └──────┬─────┘
       └──────────────┼──────────────┘
                      ▼
        Verified Response + Citations
                      │
                      ▼ (Async, Gated)
┌──────────────────────────────────────────┐
│ 6. LEARNING ENGINE                       │
│  • Feedback Signals  • Candidate Mining  │
│  • Offline Eval      • Versioned Rollout │
└──────────────────────────────────────────┘
```

### 4.1 Input Understanding Engine

Transforms raw multilingual user input into a deterministic `NormalizedInputEnvelope`:
- **Language Detection & Identification**: Probabilistic + dictionary-backed identification across primary GERSA languages (including mixed-code / Taglish / regional variants).
- **Normalization & Typo Correction**: Unicode NFC normalization, whitespace/punctuation cleanup, slang/abbreviation expansion (using approved Dictionary entries), and reversible typo suggestions that preserve raw user text for auditability.
- **Intent Detection & Context Extraction**: Classifies request type (`chat`, `write`, `code`, `research`, `file_op`, `video_bible`, `system_help`), extracts referenced projects/files, and detects safety/sensitivity flags.
- **Multilingual Processing**: Preserves source language intent and routes dictionary-verified terminology before translation or generation.

### 4.2 One Brain Core

The central stateless orchestration layer:
- **Request Orchestration**: Executes the lifecycle `Validate -> Hydrate Context -> Route -> Execute -> Post-Process -> Persist -> Stream`.
- **Internal Module Routing**: Dispatches tasks to deterministic internal handlers first (e.g., file lookup, dictionary query, calculator, structured DB query) before invoking generative models.
- **Reasoning Coordination**: Enforces token/latency budgets across Memory, Knowledge, and Reasoning engines.
- **Context Management**: Prioritizes working memory, pinned project context, retrieved knowledge snippets, and recent conversation turns without silent truncation of critical constraints.
- **Response Construction**: Formats output with provenance tags (`source: gersa_knowledge | user_memory | external_provider`), confidence metadata, and structured tool-call records.
- **Provider Abstraction**: Routes inference through `BrainInferenceProvider` interface (`NativeOneBrainAdapter` when available; `ExternalProviderAdapter`—such as Gemini/OpenAI-compatible—only as configurable fallback).

### 4.3 Memory Engine

Manages three strictly separated temporal tiers:
- **Working Memory**: Ephemeral request-scoped scratchpad (active plan, intermediate tool outputs, current file excerpts). Discarded or archived to session trace after turn completion.
- **Conversation History**: Persistent, ordered transcript per thread (`conversations` + `messages`), retrievable via cursor pagination.
- **User Memory**: Explicit long-term user preferences, facts, and project conventions (`user_memories`), **never** silently mutated without policy check or user visibility/editability.
- **Retrieval & Update Policies**: Hybrid semantic + recency scoring; deduplication; user-deletable; strict RLS isolation (`auth.uid() = user_id`).

### 4.4 Knowledge Engine

Manages verified domain and workspace knowledge:
- **Ingestion**: Chunking pipeline for approved GERSA docs, verified dictionary entries, and user-uploaded Personal Storage documents (scoped strictly to the owner unless published as global curated knowledge).
- **Organization**: Hierarchical taxonomy (`system_knowledge`, `dictionary_knowledge`, `project_knowledge`, `personal_document_index`).
- **Retrieval & Source Tracking**: Hybrid vector + full-text BM25 retrieval; every chunk carries `source_id`, `version`, `checksum`, and `trust_tier`.
- **Validation**: No unverified web scrape or raw user chat is promoted to global knowledge without curation and conflict checks.

### 4.5 Reasoning Engine

Executes structured multi-step workflows:
- **Analysis & Planning**: Decomposes complex tasks (e.g., building a Story Bible or analyzing a codebase) into explicit step graphs (`PlanStep[]`).
- **Multi-Step Reasoning & Tool Orchestration**: Executes bounded tool loops (`max_steps`, timeout guards, schema-validated tool arguments) against Personal Storage, Dictionary, Project state, or compute workers.
- **Problem Solving Verification**: Cross-checks generated plans against project continuity rules or schema constraints before committing state changes.

### 4.6 Learning Engine

Governs safe, controlled improvement over time—**never** uncontrolled online weight corruption or unvetted prompt poisoning:
- **Feedback Processing**: Captures explicit user signals (thumbs up/down, corrections, accepted/rejected suggestions) stripped of PII where used for system improvement.
- **Candidate Knowledge Generation**: Extracts candidate dictionary terms, FAQ patterns, or reasoning templates into staging queues (`candidate_*` tables).
- **Evaluation**: Automated regression suites + human/curator approval gates measure accuracy, hallucination rate, and multilingual fidelity.
- **Controlled Improvement & Versioning**: Every knowledge pack, dictionary release, and model/prompt bundle carries semantic versioning (`vMAJOR.MINOR.PATCH`) with instant rollback capability.

---

## 5. Language and Dictionary System

GERSA treats multilingual mastery—especially underserved regional and mixed-language communication—as a first-class system capability.

### 5.1 Supported Languages (Phased Rollout)

- **Tier 1 (Launch Target)**: English (`en`), Filipino / Tagalog (`tl`), Cebuano / Bisaya (`ceb`), and common code-switched patterns (`en-tl`, `en-ceb`).
- **Tier 2 (Expansion)**: Additional Philippine regional languages (Ilocano, Hiligaynon, Bikol, Waray) and major global languages (Spanish, Japanese, Korean, Bahasa Indonesia/Malay).

### 5.2 Language Detection & Identification Pipeline

1. **Fast Lexical & Script Pass**: Detects Unicode script, character n-grams, and high-frequency stopword/dictionary hits.
2. **Mixed-Language Segmentation**: Identifies intra-sentence code-switching rather than forcing a single inaccurate label.
3. **Confidence Output**: Returns `{ primary_lang, secondary_langs[], confidence_score, is_code_switched }`.

### 5.3 Dictionary Storage & Controlled Evolution

To prevent dictionary corruption, spam, or noisy slang pollution, **uncontrolled live dictionary writes are strictly prohibited**:

- **Canonical Table (`dictionary_entries`)**: Stores `id`, `lemma`, `normalized_form`, `language_code`, `part_of_speech`, `definitions_json`, `examples_json`, `synonyms_json`, `status` (`approved` | `deprecated`), `version_tag`.
- **Staging Table (`dictionary_candidates`)**: Receives new terms discovered via user feedback, Input Understanding misses, or curated imports.
- **Automatic Candidate Collection**: Logs unseen tokens exceeding frequency threshold across distinct contexts (never storing private user sentences verbatim—only anonymized/sanitized context frames or opt-in examples).
- **Duplicate Detection**: Normalized phonetic/Levenshtein + lemma matching against both `dictionary_entries` and `dictionary_candidates` merges variants and increments `observation_count`.
- **Context Validation & Confidence Scoring**: Scores candidates (`0.00–1.00`) based on cross-context consistency, morphological validity, and absence of PII/profanity/gibberish.
- **Approval Rules**:
  - Confidence `< 0.70`: Remains in staging or auto-pruned after retention window.
  - Confidence `0.70–0.94`: Queued for curator review.
  - Automatic promotion is allowed **only** for deterministic morphological inflections of already-approved root lemmas under strict validator rules; new root words always require review approval.
- **Dictionary Versioning, Synchronization & Testing**: Published as immutable snapshot releases (`dict-vX.Y.Z`) synced to edge caches; verified by golden-dataset detection/lemmatization/lookup test suites before promotion.

---

## 6. Persistent Conversation and Memory

### 6.1 Strict Separation of Data Domains

GERSA enforces hard architectural boundaries between three frequently conflated stores:

1. **Chat History (`conversations`, `messages`)**: Chronological record of user-assistant interactions within a thread/project. Editable/deletable by user; immutable audit order per thread.
2. **Permanent User Memory (`user_memories`)**: Structured, inspectable facts/preferences about the user (e.g., *"Prefers concise TypeScript examples"*). Requires explicit user consent or transparent memory-extraction notice; user can inspect, edit, or wipe any memory item at any time.
3. **Knowledge Memory (`knowledge_sources`, `knowledge_chunks`)**: Domain documentation, project reference files, and verified dictionary/system facts. Governed by source attribution and versioning—never mixed into global user memory.

### 6.2 Conversation & Message Lifecycle

- **Creation**: Authenticated user creates a `conversation` (optionally bound to `project_id` and `studio_tool_id`).
- **Message Lifecycle**: `pending` (optimistic client state + idempotency key) -> `streaming` (server SSE/stream) -> `completed` (persisted with token counts, model/engine metadata, citations) OR `failed` (persisted error code, retryable without duplicate user messages).
- **Ownership & Isolation**: Every conversation and message carries `user_id` enforced via Supabase RLS. Shared/public links (if added later) must use explicit read-only snapshot tokens, never exposing live mutable threads.
- **Retrieval & Pagination**: Cursor-based pagination (`before_seq` / `limit`) on `messages` and keyset pagination (`updated_at`, `id`) on `conversations` so long threads never degrade query latency.
- **Context Continuity**: Orchestrator loads the last $N$ turns + rolling `conversation_summary` + relevant `user_memories` + pinned `project_context`.
- **Retry & Recovery**: Client generates deterministic `client_message_id` (UUIDv4) per turn; backend enforces unique `(conversation_id, client_message_id)` constraint so network retries are idempotent.
- **Privacy Controls**: Users can toggle *"Memory Learning Off (Incognito Thread)"*, delete individual messages/threads (cascading soft-delete -> hard-purge schedule), or export full JSON history from the Security Center.

---

## 7. GERSA Personal Storage

GERSA Personal Storage is the unified, private file vault for every member across GERSA Internet Space, AI Studio, and My Projects.

### 7.1 Approved Four Main Categories

All user storage views and APIs preserve the four canonical top-level categories:
1. **Images** (`image/*`: PNG, JPEG, WebP, SVG sanitized, AVIF)
2. **Documents** (`application/pdf`, `text/*`, `.md`, `.docx`, `.csv`, `.json`, `.xlsx` etc.)
3. **Videos** (`video/*`: MP4, WebM, MOV)
4. **Folders** (Hierarchical virtual directories organizing any mix of the above categories)

### 7.2 Functional & Technical Lifecycle

- **Upload & Download**: Signed short-lived upload/download URLs generated by authenticated Cloudflare Functions after quota + MIME + filename validation; direct-to-object-storage transfer so large files never exhaust edge worker memory.
- **Private Ownership**: Every `storage_items` and `storage_folders` row belongs to `owner_id = auth.uid()` enforced by Supabase RLS and object storage path prefixing (`users/{user_id}/...`).
- **Organization**: Nested folders (`parent_folder_id` with cycle-prevention constraint), tags, favorites, and project links (`project_assets` join table).
- **Preview**: Safe sandboxed previews—in-browser image gallery, PDF/Markdown/text viewer, streaming range-request video player; SVG/HTML files must never execute inline scripts on the primary origin.
- **Search & Metadata**: Search across filename, category, tags, MIME type, size, dimensions/duration, and optional indexed document text (`knowledge_chunks`).
- **File Lifecycle & Recovery**:
  - `active` -> `trashed` (`deleted_at` set; 30-day recovery window) -> `purged` (async worker deletes object blob + DB record + vector index chunks and reclaims user quota).
- **AI & Project Integration**: Users can attach Personal Storage files directly into AI Studio prompts or bind an entire folder to a Project (e.g., Story Bible reference art, generated video shots).
- **Storage Limits & Future Expansion**: Tiered quota tracking (`storage_quota_bytes`, `storage_used_bytes`) enforced atomically on upload completion; extensible storage adapter allows seamless addition of Cloudflare R2 / S3-compatible buckets alongside Supabase Storage as media grows.

---

## 8. GERSA AI Studio and Applications

GERSA AI Studio provides a unified workspace housing specialized AI productivity and creative applications built atop One Brain, Personal Storage, and Projects.

### 8.1 Application Portfolio

| Application | Core Capabilities | Primary Integration Points |
| :--- | :--- | :--- |
| **AI Chat** | General & multilingual conversational assistant with thread persistence and tool use. | One Brain Core, Memory Engine, Dictionary |
| **AI Writing** | Long-form drafting, editing, tone adaptation, multilingual localization, outline-to-article workflows. | Documents Storage, Dictionary, Projects |
| **AI Image Generation** | Prompt crafting, style presets, aspect ratios, iterative variations, direct save to `Images`. | External/Future Image Adapters, Personal Storage |
| **AI Video Generation** | Short-clip generation & full production pipeline (detailed in Section 9). | Videos Storage, Story/Lore Bible, Projects |
| **Document Processing** | Summarization, structured extraction, Q&A over PDFs/Docs/CSVs, format conversion. | Documents Storage, Knowledge Engine |
| **Research** | Multi-step topic synthesis, source-cited briefs, structured comparison matrices. | Reasoning Engine, Knowledge Engine, Projects |
| **Coding Assistance** | Code generation, refactoring, debugging, architecture review, repo-grounded Q&A. | Reasoning Engine, Projects, Documents |
| **Knowledge Tools** | Personal/team knowledge base builder, flashcards, glossary & dictionary explorer. | Knowledge Engine, Dictionary System |
| **Project Automation** | Reusable multi-step workflow templates (e.g., Doc -> Summary -> Task Checklist -> Export). | Reasoning Engine, Projects, Storage |
| **Future Specialized Apps** | Domain vertical tools (education, audio/music, analytics) added via Module Manifest. | Module Registry SDK |

### 8.2 Reusable Modular Integration Pattern

Every AI Studio application implements a standardized **Studio App Contract**:
- **Manifest & Capability Check**: Declares required engine capabilities (`text`, `vision`, `image_gen`, `video_gen`, `doc_parse`).
- **Unified Input/Output Adapter**: Reads input from prompt + attached Personal Storage IDs + Project context; writes outputs back as versioned Project artifacts or Personal Storage files.
- **Job State Model**: Instant streaming for interactive tools; asynchronous `studio_jobs` queue with progress polling/webhooks for heavy operations (document indexing, image batches, video rendering).

---

## 9. GERSA Professional AI Video Generator

The Professional AI Video Generator is a structured, continuity-driven film and video production suite—not a one-off prompt box.

### 9.1 Layer 1: Project and Story Bible (`video_story_bibles`)

- **Core Identity**: Title, logline, one-page synopsis, full treatment.
- **Creative Direction**: Genre, sub-genre, core themes, visual/emotional tone, target audience & age rating.
- **Narrative Structure**: Act structure (3-act, 5-act, episodic, short-form hook-body-payoff), beat sheet, narrative arc tracking.
- **Screenplay & Dialogue**: Formatted scene-by-scene screenplay (`INT./EXT.`, action lines, character cues, dialogue, parentheticals) with revision history.
- **Pacing & Deliverables**: Target runtime, tempo curve, aspect ratio (`16:9`, `9:16`, `2.39:1`), frame rate, target platform specs, and export deliverables checklist.

### 9.2 Layer 2: World and Lore Bible (`video_lore_bibles`)

- **World & Setting**: Era/timeline, geography, key locations with visual reference sheets stored in Personal Storage.
- **Environment & Rules**: Physics/magic/tech rules, weather/atmosphere palette, architectural/costume motifs.
- **History & Culture**: Factions, traditions, language/dialect notes (linked to Dictionary System).
- **Characters & Relationships**: Character profiles (`video_characters`), visual anchor sheets (face/outfit consistency seeds/references), voice profile IDs, personality traits, relationship graph.
- **Continuity Rules**: Automated and manual rule registry (e.g., *"Character A wears scarred jacket after Scene 4"*, *"No modern props in Era 1"*) checked before scene/shot generation.

### 9.3 Layer 3: Production Pipeline

1. **Character Consistency Engine**: Locks reference images, style descriptors, and seed metadata per character/location across shots.
2. **Scene Breakdown**: Parses screenplay into production scenes with required characters, locations, props, mood, and continuity constraints.
3. **Shot Planning (`video_shots`)**: Breaks each scene into numbered shots with framing (`ECU`, `MS`, `WS`), subject action, and duration budget.
4. **Camera & Lighting Direction**: Camera movement (`pan`, `dolly`, `handheld`, `static`), lens focal-length feel, lighting setup (`key/fill/rim`, color temperature, time of day).
5. **Image & Video Generation**: Generates keyframe storyboards first (fast/cheap validation) -> approves keyframes -> animates shots via pluggable video generation adapters.
6. **Voice, Sound & Music**: Dialogue TTS/voice timing aligned to shot duration, SFX layer cues, background score mood/tempo markers.
7. **Editing & Final Assembly**: Timeline sequencer orders approved video clips, audio tracks, transitions, and captions; exports final master to Personal Storage (`Videos`).

### 9.4 Persistence, Recovery, Asset Management & QA

- **State Persistence**: Every Story Bible, Lore Bible, Scene, Shot, and Timeline state is stored in relational project tables with version snapshots—closing the browser never loses production progress.
- **Job Recovery**: Long-running clip renders run as idempotent `production_jobs` with retry-from-failed-shot recovery (never re-rendering completed shots).
- **Asset Management**: Intermediate keyframes, voice stems, SFX, and final renders live in a dedicated Project Folder inside Personal Storage (`My Files -> Folders -> [Project Name]`).
- **Quality Validation**: Pre-render continuity linting (checks missing character sheets, duration mismatches, broken asset links) + post-render integrity check (resolution, duration, audio sync).

---

## 10. Future Computing Infrastructure

GERSA's compute strategy scales in disciplined phases rather than assuming immediate data-center ownership:

- **Phase 1 (Free-First Serverless & Managed Edge)**: Cloudflare Pages + Edge Functions + Supabase + optional external inference APIs. Zero idle GPU cost.
- **Phase 2 (On-Demand Serverless GPU Workers)**: Ephemeral GPU containers (e.g., serverless inference endpoints) triggered only for open-weight One Brain models, embeddings, or media jobs, orchestrated by a unified `ComputeJobRouter`.
- **Phase 3 (Hybrid Dedicated & Distributed Compute)**: Dedicated GPU/CPU clusters + S3-compatible object storage + model registry + queue-based scheduler (`ComputeResourceManager`) with tenant isolation, health checks, auto-scaling, and cost-caps.
- **Phase 4 (GERSA Internet Space Cloud Fabric)**: Distributed compute nodes, local-to-cloud burst offloading (connecting future AIPRO OS / GERSA hardware nodes only on explicit user opt-in), and multi-region model serving.

---

## 11. GERSA Hardware Research

> **STRICT VALIDATION BOUNDARY**: All items in this section are **theoretical research concepts and long-term architectural targets**. **None** of these hardware designs are fabricated, benchmarked, or technically validated working hardware at this stage. They must never be marketed or documented as shipping specifications.

| Research Concept | Theoretical Objective | Current Status | Validation Gates Required Before Productization |
| :--- | :--- | :--- | :--- |
| **GERSA AI + Gaming + Server PC** | Unified workstation/micro-server form factor capable of local AI inference, high-FPS gaming, and home/edge services. | Theoretical Concept | Thermal budget modeling, power delivery validation, workload isolation benchmarks. |
| **GERSA AI ENGINE AX1** | Dedicated AI acceleration architecture / compute module target for local One Brain execution. | Theoretical Concept | Instruction/compute pipeline simulation, memory bandwidth modeling, silicon/FPGA prototyping. |
| **GERSA AI X1 Motherboard** | Custom interconnect platform designed around high-bandwidth AI/GPU/CPU topology. | Theoretical Concept | Schematic/PCB layout review, PCIe/interconnect signal integrity testing, VRM thermal testing. |
| **GERSA EPiX Memory-Sharing Concept** | Unified/pooled memory-sharing architecture reducing host-to-accelerator copy overhead for large AI models. | Theoretical Concept | Coherency & latency mathematical modeling, software driver/allocator simulation, hardware prototype verification. |
| **Thermal Guard REV 1.0** | Proactive hardware/firmware thermal monitoring, predictive throttling, and fan/pump curve control system. | Theoretical Concept | Sensor telemetry validation, PID/control-loop bench testing, fail-safe hardware cutoff verification. |
| **Custom GPU X1 Research** | Exploratory custom graphics & tensor compute architecture research. | Early Theoretical Research | Compute/shader ISA feasibility study, RTL simulation, fabrication economics analysis. |
| **Liquid Cooling Architecture** | High-density closed/modular liquid loop design supporting sustained AI + server thermal loads quietly. | Theoretical Concept | Flow-rate, pressure-drop, leak-detection, and long-duration thermal soak tests. |

---

## 12. AIPRO OS Vision

**AIPRO OS** is GERSA's long-term operating system vision bridging personal computing hardware, local AI, and GERSA Internet Space:

- **Integrated GERSA One Brain**: System-level semantic search, input assistance, and automation built natively into the OS shell while respecting user privacy.
- **Local AI Capabilities**: Runs quantized/local One Brain models directly on user CPU/GPU/NPU hardware for offline resilience and zero-latency privacy.
- **Cloud-Connected Services**: Seamless, encrypted sync with GERSA Internet Space (Personal Storage, Conversations, Projects, Dictionary snapshots) when online.
- **Application Ecosystem**: Runs sandboxed web/studio apps alongside native/containerized workloads under unified permission prompts.
- **Personal Storage Integration**: Local filesystem seamlessly mirrors/caches selected `Images`, `Documents`, `Videos`, and `Folders` from GERSA Personal Storage.
- **Hardware Management**: Native telemetry and driver/thermal integration layer (designed to pair cleanly with future Thermal Guard & compute nodes).
- **Security & Account Integration**: Verified boot, per-app capability sandboxing, hardware-backed key storage, and unified GERSA account SSO.
- **Upgradeability**: Atomic A/B OS image updates with instant rollback.
- **Commercial Direction**: Planned as a future commercial/licensed offering once validated; **no pricing tiers, SKUs, or licensing terms are invented or committed in this blueprint**.

---

## 13. GERSA Business and Monetization

GERSA operates on a **free-first platform philosophy** so anyone can access core Internet Space, Personal Storage, and foundational AI tools without paywalls:

1. **Free-First Core**: Registration, basic Personal Storage, foundational AI Chat/Studio tools, and community knowledge access remain free to maximize adoption and ecosystem growth.
2. **Future Advertising System (AdSense + GERSA Ads)**:
   - **AdSense Integration**: Non-intrusive, policy-compliant placements strictly on **public pages** and designated free-tier surfaces—**never** inside private Security Center, auth screens, or private user files.
   - **GERSA Ads (Future)**: Privacy-respecting first-party contextual sponsorship platform where advertisers target content categories/public placements without selling private user memory or Personal Storage data.
3. **Potential Business Services**: Optional team workspaces, higher storage/compute quotas, dedicated API/automation capacity, or enterprise studio pipelines—introduced only after core free platform stability is proven.
4. **Future Paid AIPRO OS**: Commercial licensing/editions for AIPRO OS when hardware/OS milestones reach market readiness.

> **Governance Guardrail**: Do not introduce paid infrastructure, billing gateways, Stripe/payment secrets, or commercial commitments into the codebase without explicit repository-owner approval.

---

<a id="part-3-gersa-system-architecture"></a>

# PART 3: GERSA SYSTEM ARCHITECTURE

# GERSA — System Architecture Specification

> **Document Status**: Canonical Technical Architecture  
> **Companion Documents**: [`GERSA_MASTER_DEVELOPMENT_BLUEPRINT.md`](./GERSA_COMPLETE_MASTER_BLUEPRINT.md) | [`GERSA_SECURITY_AND_INFRASTRUCTURE.md`](#part-5-gersa-security-infrastructure-architecture) | [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation)

---

## 1. High-Level System Topology

GERSA adopts a **Modular Monolith + Edge API** architecture deployed on **Cloudflare Pages + Cloudflare Pages Functions** and backed by **Supabase (PostgreSQL + Auth + RLS + Storage)**, with pluggable AI provider adapters and future serverless GPU workers. Unnecessary microservices are intentionally avoided so a single codebase stays fast to develop, deploy, and audit.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (React + Vite SPA)                         │
│  Public Site │ Auth │ Dashboard │ AI Studio │ My Files │ Projects │ Sec.  │
│  ───────────────────────────────────────────────────────────────────────  │
│  • State & Cache Layer       • GERSA Module Registry & SDK Hooks          │
│  • Zero Secrets / Zero Service-Role Keys / Anon Key Only (RLS Enforced)   │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ HTTPS (JSON / SSE / Signed URLs)
                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                EDGE API LAYER (Cloudflare Pages Functions)                │
│  /api/health  │ /api/auth/* │ /api/brain/* │ /api/storage/* │ /api/video/*│
│  ───────────────────────────────────────────────────────────────────────  │
│  • JWT Verification   • Input Validation (Zod)   • Rate Limiting          │
│  • One Brain Core     • Provider Adapter Router  • Secret Bindings        │
└──────────┬─────────────────────────┬──────────────────────────┬───────────┘
           │                         │                          │
           ▼                         ▼                          ▼
┌─────────────────────┐   ┌─────────────────────┐   ┌───────────────────────┐
│   SUPABASE CORE     │   │  OBJECT STORAGE     │   │  AI / COMPUTE ADAPTER │
│ • PostgreSQL + RLS  │   │ • Supabase Storage  │   │ • Native One Brain    │
│ • pgvector (Index)  │   │ • Future R2 / S3    │   │   (Planned)           │
│ • Supabase Auth     │   │ • Signed Upload/DL  │   │ • External Providers  │
│ • Audit & Job Logs  │   │   (users/{uid}/...) │   │   (Optional/Fallback) │
└─────────────────────┘   └─────────────────────┘   └───────────────────────┘
```

---

## 2. System Boundaries & Module Responsibilities

| Layer / Module | Strict Responsibilities | Explicitly Forbidden Responsibilities |
| :--- | :--- | :--- |
| **Frontend Shell (`src/shell/`, `src/pages/`)** | Routing, unified layout, accessible UI, optimistic UX, client-side state, Supabase Auth user session management, calling `/api/*` endpoints. | Holding provider API keys or service-role keys; bypassing RLS; executing direct external AI API calls from browser; mutating global dictionary directly. |
| **Module SDK (`src/core/sdk/`)** | Typed client hooks (`useBrain`, `useStorage`, `useProjects`, `useAuth`), standardized error handling, module manifest registration. | Embedding domain business logic of individual Studio tools. |
| **Edge API Gateway (`functions/api/`)** | Request auth verification, schema validation, rate limiting, CSRF/origin checks, calling internal domain services, streaming responses. | Long-running blocking CPU/video transcoding inside an edge request (must dispatch async jobs). |
| **One Brain Service (`functions/brain/`)** | Input Understanding, Core Orchestration, Memory retrieval/policy, Knowledge retrieval, Reasoning step loops, Provider fallback routing. | Direct browser exposure; unvalidated writes to `user_memories` or `dictionary_entries`. |
| **Storage Service (`functions/storage/`)** | Quota checks, MIME/filename validation, generating signed upload/download URLs, trash/restore/purge lifecycle, folder hierarchy integrity. | Streaming multi-hundred-MB file bytes through Edge Functions memory. |
| **Database Layer (`supabase/migrations/`)** | Authoritative schema, foreign-key integrity, RLS policies, indexes, vector indexes, transactional RPC functions. | Storing raw media blobs inside PostgreSQL tables. |
| **Async Workers (Future Compute)** | Heavy document chunking/OCR, batch image generation, AI video rendering/assembly, dictionary candidate batch scoring. | Serving interactive user login or synchronous UI pages. |

---

## 3. Data Ownership Matrix

Every table and storage bucket has **one authoritative owning module**. Other modules may read via RLS-governed views or service interfaces, never bypass the owner's invariants.

| Data Domain | Canonical Tables / Stores | Authoritative Owner | Retention & Isolation Policy |
| :--- | :--- | :--- | :--- |
| **Identity & Sessions** | `auth.users`, `user_profiles`, `security_audit_logs` | Identity & Security Module | Owned by user (`uid`); audit logs append-only. |
| **Conversations** | `conversations`, `messages` | Conversation Engine | Owned by user (`uid`); cascade delete on user purge; cursor paginated. |
| **User Memory** | `user_memories` | Memory Engine | Strictly private per `uid`; user-inspectable & deletable; separate from chat history. |
| **Knowledge Base** | `knowledge_sources`, `knowledge_chunks` | Knowledge Engine | Scoped by `visibility` (`system_public` vs `user_private`); source-versioned. |
| **Language & Dictionary** | `dictionary_entries`, `dictionary_candidates`, `dictionary_releases` | Dictionary Module | Public read for `approved` entries; write restricted to curated/service-role pipelines. |
| **Personal Storage** | `storage_folders`, `storage_items`, Object Bucket (`gersa-personal`) | Personal Storage Module | Strictly private per `owner_id = uid`; path prefix `users/{uid}/...`; 30-day trash recovery. |
| **Projects** | `projects`, `project_assets`, `project_links` | Projects Module | Owned by `owner_id = uid`; links storage items and conversations without duplicating blobs. |
| **Video Production** | `video_story_bibles`, `video_lore_bibles`, `video_characters`, `video_scenes`, `video_shots`, `production_jobs` | Pro Video Generator | Scoped to `project_id` + `owner_id = uid`; exports stored in Personal Storage. |
| **Studio Jobs** | `studio_jobs`, `feedback_events` | AI Studio Orchestrator | Scoped to `user_id = uid`; idempotency-key protected. |

---

## 4. API Contracts & Standardization

All `/api/*` endpoints exposed by Cloudflare Pages Functions follow a uniform versioned contract under `/api/v1/*` (with `/api/health` unversioned for infrastructure probes).

### 4.1 Request Envelope & Headers

- `Authorization: Bearer <supabase_access_token>` (required on all non-public endpoints)
- `Content-Type: application/json`
- `X-Request-Id: <uuid>` (generated client-side or assigned at edge for tracing)
- `X-Idempotency-Key: <uuid>` (required on mutating `POST` operations such as message creation, upload commit, or job dispatch)

### 4.2 Standard Response & Error Envelopes

```json
// Success Envelope
{
  "ok": true,
  "requestId": "9f1c2e3a-...",
  "data": { },
  "meta": {
    "nextCursor": null,
    "apiVersion": "v1"
  }
}

// Error Envelope
{
  "ok": false,
  "requestId": "9f1c2e3a-...",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable safe summary.",
    "retryable": false,
    "details": []
  }
}
```

### 4.3 Core Endpoint Map

| Method & Path | Purpose | Auth |
| :--- | :--- | :--- |
| `GET /api/v1/health` | Liveness + non-secret config status | Public |
| `POST /api/v1/brain/respond` | Run One Brain pipeline (SSE stream or JSON) | Required |
| `GET /api/v1/conversations` | List user conversations (keyset paginated) | Required |
| `POST /api/v1/conversations` | Create conversation (optional `projectId`, `incognito`) | Required |
| `GET /api/v1/conversations/:id/messages` | Paginated message history | Required |
| `GET /api/v1/memories` / `DELETE /api/v1/memories/:id` | Inspect/manage personal user memories | Required |
| `POST /api/v1/dictionary/detect` | Language identification & normalization diagnostics | Required |
| `GET /api/v1/dictionary/lookup` | Query approved dictionary entries | Public/Auth |
| `POST /api/v1/storage/upload-intent` | Validate metadata/quota & return signed upload URL | Required |
| `POST /api/v1/storage/commit` | Finalize upload, verify object, update quota | Required |
| `GET /api/v1/storage/items` | List/filter across `Images`, `Documents`, `Videos`, `Folders` | Required |
| `POST /api/v1/storage/items/:id/trash` / `restore` | Soft-delete or recover item | Required |
| `GET /api/v1/projects` / `POST /api/v1/projects` | Project CRUD & asset linking | Required |
| `PUT /api/v1/video/:projectId/bible` | Save Story Bible / Lore Bible snapshots | Required |
| `POST /api/v1/video/:projectId/jobs` | Enqueue storyboard/clip/assembly render job | Required |
| `GET /api/v1/security/sessions` | View security audit summary & manage sessions | Required |

---

## 5. Internal Communication & AI Orchestration

### 5.1 One Brain Execution Pipeline

```
[Request] -> Auth & Rate-Limit Middleware
          -> InputUnderstanding.process(rawText, attachments)
             ├─ LanguageDetector + DictionaryNormalizer
             └─ IntentClassifier -> NormalizedEnvelope
          -> ContextAssembler.build(uid, conversationId, projectId)
             ├─ Fetch recent N messages (Conversation Store)
             ├─ Fetch relevant user_memories (Memory Engine)
             └─ Fetch top-K knowledge_chunks (Knowledge Engine)
          -> BrainRouter.selectEngine(intent, userSettings)
             ├─ Deterministic Internal Tool? -> Execute directly
             ├─ Native One Brain available? -> NativeOneBrainAdapter
             └─ Fallback enabled? -> ExternalProviderAdapter (server secret)
          -> PostProcessor.verify(output, continuityRules, citations)
          -> Persist turn (idempotent) + Async candidate mining (gated)
```

### 5.2 Provider Abstraction Contract

External AI providers (Gemini, etc.) sit strictly behind a server-side `AiProviderAdapter` interface:
- `generateText(request: NormalizedBrainPrompt): AsyncIterable<BrainChunk>`
- `generateImage(request: ImageJobSpec): Promise<GeneratedAssetRef>`
- `generateVideo(request: VideoShotSpec): Promise<AsyncJobHandle>`
- `embedText(chunks: string[]): Promise<number[][]>`

Swapping or retiring an external provider requires **zero changes** to frontend components, Supabase tables, or One Brain orchestration rules.

---

## 6. Storage Architecture

1. **Metadata vs. Media Separation**: PostgreSQL stores metadata (`storage_items`: `id`, `owner_id`, `folder_id`, `category` ENUM `('image','document','video')`, `mime_type`, `size_bytes`, `storage_path`, `sha256`, `metadata_json`, `trashed_at`). Binary media resides strictly in object storage (`users/{uid}/{category}/{item_id}/{safe_filename}`).
2. **Pre-Signed Direct Transfers**: Prevents Cloudflare Pages Function memory/timeout limits and scales cleanly to large video files.
3. **Storage Adapter Portability**: A thin `ObjectStorageAdapter` supports Supabase Storage initially and Cloudflare R2 / S3-compatible buckets as storage volume expands, without altering database IDs or frontend APIs.

---

## 7. Error Handling, Resilience & Versioning Strategy

- **Error Classification**: Every backend error maps to deterministic codes (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `QUOTA_EXCEEDED`, `VALIDATION_ERROR`, `PROVIDER_UNAVAILABLE`, `RATE_LIMITED`, `INTERNAL_ERROR`) with explicit `retryable` boolean. Never leak stack traces, SQL errors, or provider secrets to clients.
- **Graceful Degradation**: If an optional external AI provider is down or unconfigured, non-AI platform features (Dashboard, Personal Storage, Projects, Story/Lore Bible editing, Dictionary lookup, Security Center) remain 100% operational.
- **Versioning Strategy**:
  - **API**: Path-versioned (`/api/v1/*`); breaking changes require `/api/v2/*` with deprecation headers.
  - **Database**: Sequential forward-only timestamped SQL migrations (`supabase/migrations/YYYYMMDDHHMMSS_description.sql`).
  - **Dictionary & Knowledge**: Immutable semantic snapshot tags (`dict-v1.0.0`, `kb-v1.0.0`).
  - **Project & Video Bibles**: Optimistic concurrency (`version` integer column) preventing silent overwrite across tabs.

---

## 8. Module Dependency Map

```
               [Infrastructure: Cloudflare + Supabase + CI/CD]
                                      │
                                      ▼
                     [Core Auth, RLS & Security Center]
                        │             │             │
          ┌─────────────┘             │             └─────────────┐
          ▼                           ▼                           ▼
[Personal Storage]        [Language & Dictionary]      [Projects Core]
  (4 Categories)                      │                     │     │
          │                           ▼                     │     │
          │               [Input Understanding]             │     │
          │                           │                     │     │
          └──────────────┬────────────┴──────────────┐      │     │
                         ▼                           ▼      ▼     │
             [Conversations & Memory]        [One Brain Core]     │
                         │                           │            │
                         └──────────────┬────────────┘            │
                                        ▼                         ▼
                             [AI Studio & Apps] ──────► [Pro Video Generator]
                                                                  │
                                                                  ▼
                                               [Future Compute / AIPRO OS]
```

---

<a id="part-4-gersa-development-roadmap"></a>

# PART 4: GERSA DEVELOPMENT ROADMAP

# GERSA — Complete Dependency-Aware Development Roadmap

> **Document Status**: Canonical Execution Roadmap  
> **Prerequisites**: Read [`GERSA_MODULE_INVENTORY.md`](#part-7-upstream-repository-reconciliation) and [`GERSA_DEVELOPMENT_RULES.md`](#part-6-gersa-permanent-development-rules-governance) before starting any phase.

---

## 1. Dependency Order Overview

Modules **must** be built in strict dependency order so identity, RLS isolation, storage, and contracts exist before downstream AI or studio tools depend on them:

```
Phase 0: Repo Reconciliation, Testing Harness, CI/CD & Cloudflare/Supabase Wiring
   │
   ▼
Phase 1: Core Identity, Supabase Auth, RLS Foundation & Security Center
   │
   ├──────────────────────────┬──────────────────────────┐
   ▼                          ▼                          ▼
Phase 2A:                  Phase 2B:                  Phase 2C:
Personal Storage           GERSA Internet Space       Language & Dictionary
(4 Categories + Signed IO) Shell & Projects Core      System (V1 + Staging)
   │                          │                          │
   └──────────────┬───────────┴──────────────┬───────────┘
                  ▼                          ▼
Phase 3: Persistent Conversations, Memory Separation & Knowledge Ingestion
                  │
                  ▼
Phase 4: GERSA One Brain Core + Pluggable External Provider Adapters
                  │
                  ▼
Phase 5: GERSA AI Studio Modular Apps (Chat, Writing, Docs, Code, Research, Image)
                  │
                  ▼
Phase 6: GERSA Professional AI Video Generator (Bibles + Continuity + Production)
                  │
                  ▼
Phase 7: Future Compute Expansion, Monetization (Free-First + Ads), AIPRO OS & HW R&D Gates
```

---

## 2. Phase-by-Phase Module Specifications

### Phase 0 — Repository Reconciliation, CI/CD & Baseline Tooling
- **Objective**: Establish verified Git repository linkage, Cloudflare Pages + Functions scaffolding, Supabase project linkage, and automated test/lint/build gates.
- **Existing Implementation**: Vite + React + TypeScript + `tsc --noEmit` + `vite build` exist in starter workspace; Git/CI/Wrangler/Supabase files are missing here.
- **Missing Components**: `.git` upstream sync (or repo init), `wrangler.toml`, `functions/api/v1/health.ts`, `supabase/config.toml`, `.github/workflows/ci.yml`, Vitest + Playwright setup.
- **Technical Dependencies**: GitHub repository, Cloudflare Pages project, Supabase project (free tier).
- **Required Database Changes**: None (initial migration baseline only).
- **Security Considerations**: Configure GitHub Actions & Cloudflare Secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, provider keys); verify `.gitignore` excludes `.env*` local secrets.
- **Test Requirements**: `npm run lint`, `npm run build`, Vitest smoke test, `/api/v1/health` contract test.
- **Acceptance Criteria**: Preview deployment succeeds automatically from a feature branch PR; `/api/v1/health` returns `200 OK` without exposing secrets.
- **Deployment Requirements**: Cloudflare Pages Preview environment bound to PRs; manual verification of env vars.
- **Completion Definition**: CI passes green on PR, Preview URL verified live, zero secrets in repo.

---

### Phase 1 — Authentication, Authorization, RLS & Security Center
- **Objective**: Establish zero-trust user identity, session management, Supabase RLS isolation, and the member Security Center.
- **Existing Implementation**: None in workspace.
- **Missing Components**: Supabase Auth client wrapper, Edge JWT verification middleware (`requireAuth`), `user_profiles`, `security_audit_logs`, `/auth/*` pages, `/app/security`, `/app/profile`, `/app/settings`, rate limiting.
- **Technical Dependencies**: Phase 0 (Supabase project + Cloudflare Functions).
- **Required Database Changes**:
  - `user_profiles` (`id uuid PK references auth.users`, `display_name`, `avatar_item_id`, `preferred_languages`, `created_at`, `updated_at`)
  - `security_audit_logs` (`id`, `user_id`, `event_type`, `ip_hash`, `user_agent`, `created_at`)
  - RLS policies enforcing `auth.uid() = id` / `auth.uid() = user_id` on all user tables.
- **Security Considerations**: Never trust client-supplied `user_id`; verify Supabase JWT signature on every Edge Function call; never expose `SUPABASE_SERVICE_ROLE_KEY` to `VITE_*` client bundle.
- **Test Requirements**: Automated RLS isolation tests verifying User A cannot read/write User B rows; unauthenticated requests to `/api/v1/*` return `401`.
- **Acceptance Criteria**: User can register, verify email, log in, view/revoke sessions, update profile, and request data export.
- **Deployment Requirements**: Supabase Auth redirect URLs configured for Preview and Production domains.
- **Completion Definition**: Auth E2E tests + RLS cross-tenant denial tests pass in CI and Preview.

---

### Phase 2A — GERSA Personal Storage (`Images`, `Documents`, `Videos`, `Folders`)
- **Objective**: Deliver private, quota-enforced file management supporting the four approved categories with signed transfers and 30-day recovery.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `storage_folders`, `storage_items`, object bucket `gersa-personal`, `/api/v1/storage/*` endpoints, `/app/files` UI (grid/list, upload dropzone, preview modals, trash view, search).
- **Technical Dependencies**: Phase 1 (Auth + RLS).
- **Required Database Changes**:
  - `storage_folders` (`id`, `owner_id`, `parent_folder_id`, `name`, `trashed_at`, `created_at`) with self-cycle prevention trigger.
  - `storage_items` (`id`, `owner_id`, `folder_id`, `category` CHECK IN `('image','document','video')`, `filename`, `mime_type`, `size_bytes`, `storage_path`, `sha256`, `metadata_json`, `trashed_at`, `created_at`).
  - `user_storage_quotas` (`user_id`, `quota_bytes`, `used_bytes`).
- **Security Considerations**: Enforce magic-byte/MIME validation, sanitize filenames, block inline SVG/HTML script execution via separate preview disposition/sandbox, enforce `users/{uid}/` storage bucket RLS.
- **Test Requirements**: Upload intent validation tests, quota overflow tests, cross-user signed URL denial tests, folder cycle prevention tests, trash/restore tests.
- **Acceptance Criteria**: Users can create nested folders, upload/download/preview Images, Documents, and Videos, search metadata, trash, and restore items.
- **Deployment Requirements**: Supabase Storage bucket policies deployed via migration; CORS rules restricted to GERSA origins.
- **Completion Definition**: Storage API + RLS + E2E upload/preview/restore flow verified on Preview.

---

### Phase 2B — GERSA Internet Space Shell & My Projects
- **Objective**: Build the unified responsive GERSA Internet Space shell, public website, Member Dashboard, Module Registry, and My Projects containers.
- **Existing Implementation**: Empty `src/App.tsx` placeholder.
- **Missing Components**: Public landing/about/ecosystem pages, authenticated desktop rail + mobile nav shell, Module Manifest loader, `/app` Dashboard, `/app/projects` CRUD & asset linker.
- **Technical Dependencies**: Phase 1 (Auth) and Phase 2A (Personal Storage asset references).
- **Required Database Changes**:
  - `projects` (`id`, `owner_id`, `title`, `description`, `root_folder_id`, `status`, `created_at`, `updated_at`)
  - `project_assets` (`project_id`, `storage_item_id`, `role`, `created_at`)
- **Security Considerations**: Verify ownership of both `project_id` and linked `storage_item_id` before creating `project_assets` rows.
- **Test Requirements**: Responsive layout checks (mobile/tablet/desktop), module registry lazy-load error boundary tests, project CRUD tests.
- **Acceptance Criteria**: Seamless navigation across all core surfaces; projects link Personal Storage folders/files cleanly; future modules register via manifest without editing core router.
- **Deployment Requirements**: SPA fallback routing verified on Cloudflare Pages.
- **Completion Definition**: Lighthouse accessibility & performance baseline verified; navigation E2E green.

---

### Phase 2C — Language & Dictionary System
- **Objective**: Implement deterministic + statistical language detection (`en`, `tl`, `ceb`, mixed code-switching) and a versioned, curator-gated dictionary.
- **Existing Implementation**: None in workspace.
- **Missing Components**: Language detector module, `dictionary_entries`, `dictionary_candidates`, `dictionary_releases`, lookup API, candidate review workflow, golden test corpus.
- **Technical Dependencies**: Phase 1 (Auth/roles for curator approval).
- **Required Database Changes**:
  - `dictionary_entries` (`id`, `lemma`, `normalized_form`, `language_code`, `pos`, `definitions_json`, `status`, `version_tag`)
  - `dictionary_candidates` (`id`, `raw_term`, `normalized_term`, `detected_lang`, `confidence_score`, `observation_count`, `review_status`)
  - `dictionary_releases` (`version_tag`, `published_at`, `checksum`, `entry_count`)
- **Security Considerations**: Zero unauthenticated or direct user writes to `dictionary_entries`; PII scrubbing before storing anonymized candidate context.
- **Test Requirements**: Golden multilingual accuracy suite (English, Tagalog, Cebuano, Taglish), duplicate collision tests, promotion threshold tests (`<0.70`, `0.70–0.94`, curator gate).
- **Acceptance Criteria**: High-accuracy detection on mixed-language inputs; candidates deduplicated and scored without polluting canonical dictionary.
- **Deployment Requirements**: Seed initial verified dictionary release (`dict-v1.0.0`).
- **Completion Definition**: Golden dataset accuracy & regression tests pass in CI.

---

### Phase 3 — Persistent Conversations, Memory Separation & Knowledge Engine
- **Objective**: Build durable conversation threads, strictly separated user memory, and source-tracked knowledge ingestion/retrieval.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `conversations`, `messages`, `user_memories`, `knowledge_sources`, `knowledge_chunks` (with `pgvector`), pagination/retry APIs, document chunking worker, Memory privacy UI.
- **Technical Dependencies**: Phase 1 (Auth), Phase 2A (Personal Storage docs), Phase 2B (Projects).
- **Required Database Changes**:
  - Enable `pgvector` extension in PostgreSQL.
  - Tables for `conversations`, `messages` (unique `(conversation_id, client_message_id)`), `user_memories`, `knowledge_sources`, `knowledge_chunks`.
- **Security Considerations**: Incognito thread flag suppresses memory extraction; user can view/delete any `user_memories` entry; private document chunks isolated by `owner_id`.
- **Test Requirements**: Idempotent message retry tests, cursor pagination tests, RLS isolation on vectors/memories, document ingestion unit tests.
- **Acceptance Criteria**: Conversations persist across refreshes/devices; retries never duplicate messages; knowledge queries return verifiable source citations.
- **Deployment Requirements**: Vector index tuned (`ivfflat`/`hnsw`); background ingestion timeout guards verified.
- **Completion Definition**: End-to-end conversation + memory + doc-RAG integration tests pass.

---

### Phase 4 — GERSA One Brain Core & Provider Adapter Layer
- **Objective**: Implement the unified One Brain orchestration pipeline (Input Understanding -> Core -> Memory/Knowledge/Reasoning -> Post-processing -> Learning Queue) behind `AiProviderAdapter`.
- **Existing Implementation**: `@google/genai` listed in `package.json`; zero runtime orchestration code.
- **Missing Components**: `InputUnderstandingEngine`, `OneBrainOrchestrator`, `ContextAssembler`, `ReasoningPlanner`, `LearningFeedbackQueue`, `GeminiFallbackAdapter`, SSE streaming endpoint `/api/v1/brain/respond`.
- **Technical Dependencies**: Phase 2C (Language/Dictionary), Phase 3 (Memory & Knowledge).
- **Required Database Changes**: `feedback_events`, `brain_traces` (non-PII latency/step telemetry).
- **Security Considerations**: Server-side-only provider secrets; prompt-injection separation between untrusted document text and system instructions; bounded tool execution (`max_steps`).
- **Test Requirements**: Mocked adapter unit tests for Input Understanding, context budgeting, deterministic tool dispatch, and fallback degradation when external provider fails.
- **Acceptance Criteria**: Multilingual queries normalize through Dictionary, retrieve Memory/Knowledge cleanly, stream responses with source tags, and degrade gracefully if external API key is absent.
- **Deployment Requirements**: Server-side secret bindings configured in Cloudflare Pages (`GEMINI_API_KEY` etc.) without any `VITE_*` exposure.
- **Completion Definition**: Full One Brain orchestration test suite passes; native vs. external adapter boundary verified.

---

### Phase 5 — GERSA AI Studio & Applications
- **Objective**: Ship modular AI Studio apps (Chat, Writing, Image Gen, Document Processing, Research, Coding Assistance, Knowledge Tools, Project Automation) using the standardized Studio App Contract.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `/app/studio` workspace, `studio_jobs` queue, individual lazy-loaded Studio modules, Storage/Project bidirectional output saving.
- **Technical Dependencies**: Phase 2A (Storage), Phase 2B (Module Registry + Projects), Phase 4 (One Brain).
- **Required Database Changes**: `studio_jobs` (`id`, `user_id`, `project_id`, `tool_id`, `status`, `input_ref`, `output_storage_ids`, `error_code`, `created_at`).
- **Security Considerations**: Output sanitization (Markdown/code rendering without XSS); rate limits per user on expensive image/batch jobs.
- **Test Requirements**: Contract tests for each Studio module manifest, async job retry tests, XSS sanitization tests.
- **Acceptance Criteria**: Users can launch each tool, attach Personal Storage inputs, and save outputs directly to Projects and `Images`/`Documents`.
- **Deployment Requirements**: Lazy chunk splitting verified so initial bundle stays lean.
- **Completion Definition**: All Phase 5 Studio modules pass integration and UI smoke tests on Preview.

---

### Phase 6 — GERSA Professional AI Video Generator
- **Objective**: Deliver the production-grade Story Bible, World & Lore Bible, Continuity Engine, Shot Planner, Keyframe/Clip Pipeline, and Final Timeline Assembly.
- **Existing Implementation**: None in workspace.
- **Missing Components**: `/app/studio/video` suite, `video_*` tables, continuity linter, storyboard keyframe previewer, async video shot render orchestrator, audio/voice timing editor, export-to-Personal-Storage pipeline.
- **Technical Dependencies**: Phase 2A (`Videos`/`Images` Storage), Phase 2B (Projects), Phase 4 (One Brain Reasoning), Phase 5 (`studio_jobs`).
- **Required Database Changes**: `video_story_bibles`, `video_lore_bibles`, `video_characters`, `video_scenes`, `video_shots`, `video_timelines`, `production_jobs`.
- **Security Considerations**: Strict ownership RLS across all bible/shot tables; cost/quota guardrails on video generation adapter calls.
- **Test Requirements**: Continuity rule validator tests, optimistic version conflict tests, partial-failure shot recovery tests (completed shots preserved on retry).
- **Acceptance Criteria**: Creator can author Story & Lore Bibles, lock character reference sheets, generate storyboards, render/retry individual shots, and assemble a downloadable master video in `My Files -> Videos`.
- **Deployment Requirements**: External video worker / adapter endpoint configured asynchronously (never blocking Cloudflare Function 30s limits).
- **Completion Definition**: Full multi-scene project survives reload, passes continuity lint, and recovers cleanly from simulated shot failure.

---

### Phase 7 — Future Compute, Monetization (Free-First + Ads), AIPRO OS & Hardware R&D
- **Objective**: Scale compute infrastructure, introduce non-intrusive public-surface monetization (AdSense / GERSA Ads) only after owner approval, and advance AIPRO OS / Hardware R&D through formal validation gates.
- **Existing Implementation**: None (conceptual blueprint only).
- **Missing Components**: Serverless GPU worker router (`ComputeJobRouter`), R2 storage tiering, AdSense public-page slot wrapper, AIPRO OS local-sync protocol, hardware lab validation telemetry.
- **Technical Dependencies**: Phases 0–6 stable in Production; explicit owner approval for any paid infrastructure or ad/commercial launch.
- **Required Database Changes**: `compute_jobs`, `ad_placements_config` (public surfaces only).
- **Security Considerations**: Zero private user memory/files shared with ad networks; strict tenant isolation on distributed GPU workers.
- **Completion Definition**: Each sub-initiative requires its own approved RFC, security review, and dedicated validation benchmark before leaving experimental status.


### Phase 7A — Smart Usage & Credit Controls (Proposed, gated)

- **Objective**: Add independent short-term burst protection, true rolling usage allowances, and separate monthly generation-credit pools without conflating request counts with provider cost.
- **Verified current baseline**: The repository currently enforces fixed one-hour request-count quotas of 30 chat, 5 image, and 3 drama requests per authenticated member. These are not rolling-window credits. The current quota function consumes a request before provider processing and has no reservation/settlement/refund lifecycle.
- **Target architecture**: Layer a short-term token-bucket or equivalent burst limiter, a configurable rolling usage allowance, and independent image/video/audio generation-credit pools. Each capability must have its own server-side policy and availability gate.
- **Credit accounting**: Use atomic reservations, idempotency keys, an auditable immutable ledger, provider usage reconciliation, and safe handling of unknown provider outcomes. The browser must never determine authoritative prices, balances, or charges.
- **Capability boundary**: Image credits may be piloted only after provider cost and failure semantics are verified. Video/audio credits remain unavailable until real GERSA rendering/processing handlers exist; a manual Meta AI prompt handoff is not a billable GERSA video render.
- **Required safeguards**: Preserve current quotas during shadow testing; keep provider costs disabled until explicit budget approval; add per-member isolation, concurrency, RLS, refund/reconciliation, cooldown independence, and regression tests.
- **Detailed specification**: See [GERSA One Brain Smart Usage & Credits](./GERSA_ONE_BRAIN_SMART_USAGE_AND_CREDITS.md).
- **Approval gate**: This is a design proposal only. No production migration, quota change, paid provider spend, billing integration, feature activation, or deployment is authorized by this roadmap entry.

---

<a id="part-5-gersa-security-infrastructure-architecture"></a>

# PART 5: GERSA SECURITY & INFRASTRUCTURE ARCHITECTURE

# GERSA — Security, Privacy & Infrastructure Architecture

> **Document Status**: Canonical Security & Infrastructure Specification  
> **Non-Modification Notice**: No existing configuration files, environment variables, secrets, or deployment settings were altered during the creation of this blueprint.

---

## 1. Security & Privacy Architecture

### 1.1 Authentication & Authorization Boundaries

- **Identity Provider**: Supabase Auth issues short-lived JWT access tokens + rotating refresh tokens.
- **Browser Client**: Uses **only** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publicly safe anon key strictly constrained by PostgreSQL Row-Level Security).
- **Edge Functions (`functions/api/v1/*`)**: Every protected route extracts `Authorization: Bearer <jwt>`, verifies signature and expiration against Supabase Auth/JWKS, and derives `uid` strictly from the verified token—**never** from request body/query parameters.
- **Role-Based Access Control (RBAC)**:
  - Standard members: Access exclusively own rows (`auth.uid() = owner_id`).
  - Dictionary/Knowledge curators: Explicit `app_metadata.role = 'curator'` verified server-side via JWT claims and RLS policies.
  - Service Role: Used **only** inside trusted server-side edge/background jobs when performing cross-cutting system tasks (e.g., scheduled trash purge or dictionary release snapshots)—never exposed to client bundles or logged.

### 1.2 Supabase Row-Level Security (RLS) Baseline

RLS **must be enabled** (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`) on every user-owned table in PostgreSQL. Reference policy pattern:

```sql
-- Standard User Isolation Policy Pattern (Target Specification)
ALTER TABLE public.storage_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "storage_items_owner_select"
  ON public.storage_items FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_insert"
  ON public.storage_items FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_update"
  ON public.storage_items FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "storage_items_owner_delete"
  ON public.storage_items FOR DELETE
  USING (auth.uid() = owner_id);
```

- **Storage Bucket RLS**: Object paths strictly prefixed `users/{auth.uid()}/...` so Supabase Storage policies enforce `(storage.foldername(name))[2] = auth.uid()::text`.
- **Separation of Chat, Memory & Knowledge**: `user_memories` and private `knowledge_chunks` enforce strict `owner_id = auth.uid()`; public `dictionary_entries` allow `SELECT` for `status = 'approved'` while blocking client `INSERT`/`UPDATE`/`DELETE`.

### 1.3 API Key & Secret Governance

| Secret / Variable | Scope | Allowed Location | Forbidden Location |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Public client config | Browser bundle / `.env.example` | N/A (public by design when RLS enabled) |
| `SUPABASE_SERVICE_ROLE_KEY` | Full DB admin bypass | Cloudflare Pages Secrets / CI Secrets | Frontend (`VITE_*`), Git commits, logs |
| `GEMINI_API_KEY` (and other AI provider keys) | Server-side AI calls | Cloudflare Pages Secrets / Server `env` | Browser code, client network payloads, Git |
| `CLOUDFLARE_API_TOKEN` | CI/CD deployment | GitHub Actions Encrypted Secrets | Repository files, `.env` |

### 1.4 Input Validation, Rate Limiting & Upload Security

- **Schema Validation**: Every Edge Function validates payloads with strict runtime schemas (e.g., Zod), rejecting unknown fields, oversized payloads, and invalid UUIDs with `400 VALIDATION_ERROR`.
- **Rate Limiting**:
  - Auth & password-reset endpoints: Strict IP + account rate limits (Cloudflare WAF / Rate Limiting rules + Edge token bucket).
  - AI Brain & Studio generation endpoints: Per-user sliding-window quotas + concurrency caps preventing cost amplification.
- **Upload Validation (Personal Storage)**:
  1. Validate declared MIME type & extension against approved allowlists (`Images`, `Documents`, `Videos`).
  2. Enforce max file size & atomic user quota check **before** issuing signed upload URL.
  3. Sanitize filenames (`path.basename`, strip control chars/null bytes, store under UUID path).
  4. Verify magic bytes / actual MIME on commit or async scan; serve user SVG/HTML/PDF previews with `Content-Security-Policy: sandbox` and `X-Content-Type-Options: nosniff` (or dedicated preview subdomain) so stored XSS cannot execute on GERSA's primary origin.

### 1.5 Session Security, Logging, Backup & Recovery

- **Session Security**: Short JWT expiry, refresh token rotation enabled in Supabase Auth, Security Center displays active sessions and supports *"Sign out all devices"*.
- **Security Headers**: Enforce `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and strict `Content-Security-Policy` via Cloudflare Pages `_headers`.
- **Logging & Privacy**: Structured JSON request logs (`requestId`, `route`, `status`, `latencyMs`, `uid_hash`). **Never** log JWTs, passwords, API keys, raw user prompts, or private file contents.
- **Backup & Recovery**: Automated Supabase daily database snapshots + migration replay capability in Git; Personal Storage 30-day soft-delete trash window before irreversible object purge.

### 1.6 Threat Analysis Matrix (STRIDE)

| Threat | Attack Vector | Mandatory Mitigation |
| :--- | :--- | :--- |
| **Spoofing** | Forged `user_id` in API payload | Ignore body `user_id`; derive `uid` solely from verified Supabase JWT. |
| **Tampering** | Poisoning global dictionary or another user's Story Bible | Curator-only writes to `dictionary_entries`; RLS `WITH CHECK` + optimistic `version` lock. |
| **Repudiation** | Disputed logins, session revocations, or deletions | Append-only `security_audit_logs` + soft-delete timestamps. |
| **Information Disclosure** | Service-role/AI key leaked in Vite build; IDOR on storage files | Server-only secrets (never `VITE_*`); signed short-lived URLs + RLS path isolation. |
| **Denial of Service** | Unbounded AI token loops or large file uploads through edge worker | Bounded `max_steps`/timeouts, rate limits, direct-to-bucket signed uploads. |

---

<a id="part-7-upstream-repository-reconciliation"></a>

# PART 7: UPSTREAM REPOSITORY RECONCILIATION

> **LATEST STATUS ADDENDUM (2026-12-16):** The table below is a historical upstream snapshot from the earlier main-branch audit. For the current PR #93 integration branch, use [GERSA Blueprint Implementation Status](GERSA_BLUEPRINT_IMPLEMENTATION_STATUS.md). That dated audit supersedes older status labels where they differ, and separates code verified from features still requiring live acceptance. PR #93 remains open and unmerged; automated CI success is not proof of production deployment or live end-to-end operation.

> **Audit date:** 2026-12-11  
> **Repository:** `louiegiegersabalino-prog/gersa-internet-space`  
> **Branch / inspected commit:** `main` / `77f3b6616fe7feb81d9e8b3e1b99b61a93baa70`  
> **Method:** Read-only inspection of the upstream Git tree, application components, Pages Functions, provider adapters, Supabase schema/migrations, tests, Wrangler configuration, and GitHub Actions workflows. This verifies repository implementation, not every live production setting or end-to-end production behavior.

## 7.1 Ground-truth correction

The Gemini workspace files uploaded with this document are a separate starter project. Their package manifest identifies `react-example`, React 19, Vite 8, Tailwind, and an empty `App.tsx`. The upstream GERSA repository instead uses `gersa-internet-space`, React 18.3, Vite 6, Supabase JS, Zod, Vitest, and Wrangler; it contains a substantial `src/`, `functions/`, `packages/`, `supabase/`, `tests/`, and `.github/workflows/` tree. The starter files are not safe replacements for upstream files.

The original Part 1 inventory remains useful as a record of what Gemini inspected in its own workspace. It must not be interpreted as the current upstream inventory. The status matrix below is the source of truth for the inspected upstream commit.

## 7.2 Status definitions for this upstream audit

- **Implemented (code verified):** Relevant executable code, configuration, schema, or tests were found in the upstream repository. This does not automatically mean the live feature has been fully acceptance-tested.
- **Partially implemented:** A meaningful subset exists, but important pieces of the approved target design are absent.
- **Designed / research only:** Requirements or concepts are documented, but no corresponding production implementation was found.
- **Not found in inspected tree:** No corresponding implementation was found in the inspected repository tree. This is not a claim about external services that were not inspected.

## 7.3 Upstream module status matrix

| # | System | Upstream status | Repository evidence and boundary |
|---:|---|---|---|
| 1 | Frontend application shell and dashboard | **Partially implemented** | `src/App.jsx`, `src/styles.css`, and component files provide the signed-in application shell and dashboard sections. It is not yet the full route-based public/member platform described in the target architecture. |
| 2 | Supabase authentication | **Implemented (code verified)** | `src/lib/supabase.js` creates the browser client; `src/App.jsx` uses Supabase sign-up, password sign-in, session restoration, auth-state listener, and sign-out. Live email delivery and all redirect settings require environment-level verification. |
| 3 | Profiles foundation | **Implemented (limited)** | `supabase/schema.sql` defines `profiles`, owner RLS policies, and an Auth-user trigger. A full profile-management surface is not established by this schema alone. |
| 4 | Cloudflare Pages Functions / backend | **Implemented (code verified)** | `functions/api/chat.js`, `functions/api/image.js`, and `functions/api/drama/generate.js` provide server-side endpoints; `wrangler.jsonc` declares Pages output and the Workers AI binding. |
| 5 | External AI provider adapters | **Implemented (code verified)** | `functions/_lib/engines/` contains Gemini, OpenAI, Anthropic/Claude, and Groq adapters plus routing/fallback logic. These are provider integrations, not GERSA One Brain. |
| 6 | GERSA AI chat / One Brain orchestration | **Implemented (bounded integration; code verified in PR #87)** | The UI sends authenticated requests to `/api/chat`; the server validates the Supabase session, validates the message/provider, enforces chat quota, runs the Input Understanding V3 baseline, plans/routes through the One Brain capability registry, and executes connected text/image/research/video-prompt handlers. Text execution still uses configured external providers; the full target architecture is not complete. |
| 7 | AI image generation | **Implemented (code verified; runtime binding required)** | `functions/api/image.js` calls the Cloudflare Workers AI binding and checks authentication, prompt length, and usage limits. The `AI` binding must be available in the target Pages environment. |
| 8 | Persistent AI conversation history | **Implemented (partial)** | `ai_conversations` and `ai_messages` are defined in `20261211000000_ai_conversation_history.sql` with RLS. `src/App.jsx` creates, saves, restores, and opens conversations; the sidebar is in `src/components/ConversationSidebar.jsx`. The current UI loads a bounded recent list and messages without the blueprint's cursor pagination/idempotency model. |
| 9 | GERSA Personal Storage | **Partially implemented** | `src/components/MyFiles.jsx`, `src/lib/storage-list-all.js`, and `src/lib/generated-image-storage.js` support the four visible categories, private bucket operations, uploads/downloads/deletes, and generated-image saving. The migration creates a private `gersa-personal-storage` bucket, MIME allowlist, per-user object policies, and a 50 MB file limit. Trash/recovery, atomic per-user storage quotas, full metadata indexing, and the blueprint's signed-transfer service are not established by the inspected implementation. |
| 10 | Drama Creator / structured story generation | **Partially implemented** | `functions/api/drama/generate.js`, `functions/_lib/drama-creator.js`, `drama-production-profile.js`, `drama-scene-builder.js`, the Drama Creator UI, and the drama migration implement authenticated AI-generated project/episode/character/scene data and persistence. This is a meaningful creative-production foundation, not the complete video rendering/assembly suite. |
| 11 | Meta AI Video Generator | **Prompt handoff only** | `src/components/MetaVideoGenerator.jsx` builds and copies a video prompt, then opens Meta AI. Its UI explicitly identifies a manual handoff and says a direct video API connection is not available in this workspace. It does not render video inside GERSA. |
| 12 | Input Understanding Engine V3 | **Integrated into One Brain chat (bounded baseline)** | `packages/input-understanding-engine/src/v3/` supplies the pipeline used by `functions/_lib/one-brain/input-understanding.js`; the current production baseline registers the language and conservative intent analyzers. This is an English/Filipino/Taglish baseline, not universal multilingual understanding, and the full dictionary/cloud-memory integration remains future work. |
| 13 | Language Dictionary | **Implemented locally; cloud integration not found** | `packages/language-dictionary/` contains normalization, duplicate detection, candidate scoring/workflow, and memory/IndexedDB stores. Tests cover dictionary behavior. The inspected storage implementation is browser-local IndexedDB; a shared Supabase dictionary schema, cross-device synchronization, and automatic end-to-end collection from every detector were not found. |
| 14 | General My Projects workspace | **Partially implemented** | Drama projects are persisted and browsable through the Drama Creator. A general project system linking arbitrary conversations, files, and studio artifacts as described in the blueprint was not found. |
| 15 | Security Center | **Not found as a dedicated module** | Security controls exist in backend/schema boundaries (Supabase Auth checks, RLS, private Storage policies, input validation, AI usage limits). A dedicated sessions/audit-log/privacy dashboard and complete security-center workflows were not found in the inspected tree. |
| 16 | AI usage limits | **Implemented (code verified)** | `ai_usage_windows` and `consume_ai_usage_limit(text)` are defined in the storage/rate-limit migration; the chat, image, and drama endpoints call the enforcement helper. The configured fixed-window limits are 30 chat, 5 image, and 3 drama requests per hour per authenticated user. |
| 17 | GitHub Actions CI | **Implemented (workflow present)** | `.github/workflows/ci.yml` installs dependencies, runs `npm audit --audit-level=high`, `npm test`, and `npm run build`. |
| 18 | Cloudflare Pages deployment workflows | **Implemented but gated** | `pages-preview-build.yml` and `pages-deploy.yml` define separate preview build/deploy and production deploy jobs. The deployment jobs require the corresponding repository variable to equal the exact string `true`; they remain disabled until the owner completes the documented environment/secrets setup and deliberately enables them. Workflow presence is not proof that the new Actions deployment pipeline has deployed production. |
| 19 | Automated tests | **Implemented (repository test suite present)** | `tests/` includes tests for chat/provider routing, conversation recovery, storage, image endpoint, drama generation, Input Understanding V3, and dictionary behavior. CI is configured to run Vitest. |
| 20 | Full professional AI video production pipeline | **Designed / partial foundation** | Drama project and scene planning foundations exist, but a complete Story Bible + World/Lore Bible lifecycle, character-reference consistency system, actual video-provider rendering, timeline editor, audio assembly, and final render/recovery pipeline were not found. |
| 21 | GERSA One Brain orchestration | **Implemented (bounded orchestration); full independent AI target remains future work** | PR #87 adds a provider-neutral One Brain core, planner, capability registry, intent router, Input Understanding V3 adapter, and production composition connected to `/api/chat`. The connected execution engines remain Gemini/Groq and Cloudflare Workers AI/Brave Search integrations. Native inference, durable memory, full knowledge/reasoning/learning pipelines, and full autonomy are not implemented. |
| 22 | Shared cloud memory and knowledge engine | **Designed / not found** | Conversation history exists, but separate durable user-memory and source-tracked knowledge-engine schemas/services described in the target design were not found. Chat history must not be confused with long-term user memory. |
| 23 | Future distributed compute, custom hardware, AIPRO OS, and advertising system | **Research / future vision** | These remain long-term concepts in the blueprint; no production implementation was found in the inspected repository tree. |

## 7.4 Verified upstream stack and configuration

- Frontend: React `18.3.1`, Vite `6.4.4`.
- Backend/client data: `@supabase/supabase-js`, Cloudflare Pages Functions, Wrangler.
- Validation/testing: Zod `4.x`, Vitest `5.x`.
- Build output: `dist/`; Wrangler configuration is in `wrangler.jsonc`.
- Browser build variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in `.env.example`.
- Pages Functions runtime variables/secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and optional provider keys in `.dev.vars.example` / Cloudflare runtime settings.
- The inspected server routes use the member's Supabase access token with the anon key for user-scoped requests. Do not add a service-role key unless a reviewed server-only use case actually requires it.

## 7.5 Documentation corrections and implementation guidance

1. Treat the original Gemini starter-workspace audit as historical context only; use this Part 7 matrix for upstream status.
2. Keep the existing provider adapters, Pages Functions, Supabase migrations, and current application workflows intact while developing One Brain as a modular replacement/primary engine.
3. Keep Input Understanding V3 and Dictionary packages independently testable; plan and test their integration before routing production chat through them.
4. Expand Personal Storage additively. Preserve the private bucket and current owner-scoped policies; design trash, quotas, metadata, and recovery as reviewed migrations rather than replacing existing storage.
5. Extend Drama Creator toward the approved professional video pipeline without representing prompt generation or manual Meta AI handoff as actual video rendering.
6. Distinguish CI verification from deployment. The CI workflow runs tests/build; Pages deployment remains gated by repository variables and environment secrets.
7. Do not copy the uploaded Gemini starter `package.json`, `App.tsx`, `main.tsx`, `index.css`, or its environment examples over upstream files. They belong to a different workspace and would discard working GERSA code/configuration.
8. Any production runtime, Supabase migration application, Cloudflare secret, deployment-gate, or billing change requires its own verification and owner approval.



</details>
