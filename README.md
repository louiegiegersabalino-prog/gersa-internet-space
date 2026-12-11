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

Cloudflare Pages uses separate build-time and Functions runtime settings. Add the build variables first, then add the runtime bindings; values in one scope are not automatically available in the other. Configure both scopes for **Production** and **Preview**, using matching Supabase project values in each environment.

1. In the Pages project, open **Settings → Variables and Secrets** and select **Production**. Add the following as **build variables**:
   - `VITE_SUPABASE_URL` — the Supabase project URL.
   - `VITE_SUPABASE_ANON_KEY` — the Supabase publishable key or legacy anon public key.
2. Select **Preview** and add the same two build variable names, with the Supabase project values intended for preview deployments.
3. In **Settings → Variables and Secrets**, add the Pages Functions **runtime** bindings in both Production and Preview:
   - `SUPABASE_URL` — the matching Supabase project URL.
   - `SUPABASE_ANON_KEY` — the matching publishable/anon public key.
   - For each AI provider you enable, add its API key as a **secret**: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, and/or `ANTHROPIC_API_KEY`.
4. Optionally add runtime variables `DEFAULT_AI_PROVIDER` (defaults to `gemini`), `FALLBACK_AI_PROVIDER`, `GEMINI_MODEL`, `GROQ_MODEL`, `OPENAI_MODEL`, and `ANTHROPIC_MODEL`. The default provider and any selected fallback must have their corresponding API key configured.
5. Configure the Workers AI binding named `AI` in the Cloudflare Pages project settings for Production and Preview. Keep the existing binding; no API key is needed for this binding.
6. Save the settings and redeploy after changing build variables. Vite embeds `VITE_` values into the frontend during `npm run build`; changing runtime bindings alone does not update the frontend bundle.

The Vite frontend reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` at build time. Pages Functions read the separate runtime values above from `env`. Wrangler runtime variables and secrets do **not** become Vite build variables. The Supabase publishable/anon key is browser-visible by design; never use a Supabase `service_role` or secret key in a `VITE_` variable. Private AI provider API keys belong only in runtime secrets.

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
