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

The frontend needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the environment of the process that runs `npm run build`. With this Wrangler-managed project, do not add them as Wrangler runtime `vars` and expect Vite to see them, and do not enter them as encrypted Pages Secrets: neither mechanism supplies values to the Vite build.

To keep the Wrangler-managed Pages configuration, build and upload through an external deployment runner such as GitHub Actions:

1. Create GitHub Actions environments named `production` and `preview`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in each environment, using the Supabase project intended for that deployment. The publishable/anon key is browser-visible; never use the Supabase `service_role` or secret key.
3. Configure a deployment workflow to select the matching GitHub environment, run `npm ci` and `npm run build` with those two variables, then run `npx wrangler pages deploy dist --project-name gersa-internet-space --branch <deployment-branch>`. Use the Cloudflare Pages production branch for Production; use the intended branch name for Preview. Provide a Cloudflare API token with Pages write permission and the account ID to the workflow as protected GitHub environment secrets/variables.
4. Coordinate or pause the existing Cloudflare Git-triggered builds before relying on the external workflow, so one commit does not race into competing deployments. Cloudflare documents Wrangler uploads for existing Git-integrated Pages projects and recommends Direct Upload when using an external build platform.

The repository's current GitHub Actions workflow only tests and builds; it does not deploy to Pages. Adding the two GitHub environment values alone will therefore not change the current Cloudflare Git-integrated build. A deployment workflow and the corresponding protected GitHub environment configuration are still required for this method.

### Pages Functions runtime configuration

In the Cloudflare Pages project, open **Settings → Variables and Secrets**. For **both Production and Preview**, add the following names as **encrypted Secrets**, with values for the corresponding environment:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- For each enabled provider, its API key: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, and/or `ANTHROPIC_API_KEY`

These are read by Pages Functions from `env`. Set them separately for Production and Preview and redeploy the relevant environment after changes. Do not expose AI provider keys to Vite or commit them.

Non-secret runtime values can be declared under the Wrangler `vars` key. A top-level `vars` applies across environments and does not replace the existing top-level Workers AI binding. Pages Wrangler environment overrides are not Workers environment inheritance: if adding an `env.production` or `env.preview` override for non-inheritable configuration such as `vars`, repeat all required non-inheritable bindings there, including the `AI` binding, or deployment validation can fail. The project keeps its current AI binding unchanged and uses separately scoped encrypted Secrets for the Supabase runtime values instead.

Cloudflare references: [Pages build environment variables](https://developers.cloudflare.com/pages/configuration/build-configuration/#environment-variables), [Pages Wrangler configuration and source of truth](https://developers.cloudflare.com/pages/functions/wrangler-configuration/#source-of-truth), [Pages Function secrets](https://developers.cloudflare.com/pages/functions/bindings/#secrets), and [Direct Upload with Wrangler](https://developers.cloudflare.com/pages/get-started/direct-upload/#wrangler-cli).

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
```

The repository CI workflow runs dependency auditing, tests, and the production build on pushes and pull requests targeting `main`.

## Free-tier and production readiness

Cloudflare, Supabase, and AI provider free tiers have limits and can change. AI requests can incur usage charges depending on provider and plan. A database-backed server-side quota limits each signed-in account to 30 chat, 5 image, and 3 drama-generation requests per hour; adjust the values in the AI usage migration only after estimating provider costs. Add abuse monitoring, privacy/terms documentation, and operational monitoring before inviting a large public audience. A successful frontend build alone does not verify deployed API configuration or end-to-end production behavior.
