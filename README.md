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

