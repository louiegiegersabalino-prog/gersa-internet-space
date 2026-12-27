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
5. Apply only migrations explicitly approved for deployment in `supabase/migrations/`, in filename order. Skip any file marked `PROPOSAL ONLY`; it is not an executable migration. Before applying `20261227000100_server_owned_assistant_messages.sql`, add the encrypted `SUPABASE_SERVICE_ROLE_KEY` Pages Function secret to both Production and Preview, then verify it is present without printing its value. This migration restricts browser inserts to user messages and removes member UPDATE privileges on chat messages.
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
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; required for trusted assistant-history writes and chat-attachment metadata)
- For each enabled provider, its API key: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, and/or `ANTHROPIC_API_KEY`

These are read by Pages Functions from `env`. Set them separately for Production and Preview; changes apply to the relevant Pages Functions runtime and do not need to be provided to the Vite build. The service-role key must remain an encrypted Pages Secret and must never be placed in a `VITE_` variable, browser bundle, GitHub Actions build environment, or client-side code. Direct member provider selection for chat and Drama Creator is limited to Gemini. Groq is available only as an automatic fallback when the owner explicitly sets `GERSA_ALLOW_PROVIDER_FALLBACK=true`; leave it unset unless billing and provider access are approved. Do not expose AI provider keys to Vite or commit them.

The optional platform-wide monthly spend guard is disabled by default. To enable it, the owner must set `GERSA_SPEND_GUARD_ENABLED=true`, choose a positive `GERSA_MONTHLY_SPEND_CAP_USD`, and configure `SUPABASE_SERVICE_ROLE_KEY` as a server-only Pages Function secret. It reserves conservative worst-case amounts across all members before Gemini, approved Groq fallback, or Workers AI image calls. Unknown providers/models and missing guard configuration fail closed. Reservations are intentionally not refunded automatically when an upstream outcome is uncertain. Apply `20261227000200_platform_spend_guard.sql` only after review and explicit approval. The guard is not active merely because the code exists.

Approval-required One Brain actions call the separate GERSA Defense verifier adapter. Configure `GERSA_DEFENSE_URL` (HTTPS only) and `GERSA_DEFENSE_SERVICE_TOKEN` as server-only Pages Function secrets only after the separately operated Defense service implements the one-time decision contract: it must consume the opaque decision token and return an approved decision bound to the exact member ID, capability, SHA-256 digest of the canonical message, full request context, structured understanding, and execution plan, decision ID, and expiry (maximum five minutes). The digest uses stable key ordering; changing a project/session target or execution parameter invalidates the approval. Missing configuration, invalid/replayed/expired decisions, or network errors remain `pending_approval`. The adapter is wired, but no live Defense endpoint is present or configured in this repository; do not treat this as an active approval authority yet.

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
