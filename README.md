# GERSA Internet Space

GERSA Internet Space is a React + Vite web workspace with Supabase authentication and modular features including GERSA AI, Story & Scene Creator, AI Studio, and My Files. Some server-backed features require their Cloudflare and Supabase resources to be configured before they can operate.

## Requirements

- Node.js 20 or newer
- Git and a GitHub account
- Cloudflare Pages account
- Supabase project

## 1. Local frontend setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` using your Supabase project URL and anon/publishable key. Open the local URL printed by Vite.

**Important:** `npm run dev` starts the Vite frontend only. It does not run Cloudflare Pages Functions under `/api`. Use the deployed Pages environment for API validation until the Wrangler local Functions workflow is documented and configured.

## 2. Supabase setup

1. Create a project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and anon/publishable key.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your local `.env`.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.
5. In Authentication → URL Configuration, add your local development URL and deployed Pages URL to the allowed redirect URLs.
6. Keep email confirmation enabled for a public website.

The current SQL schema creates the member profiles table and authentication trigger. It does **not** create the `gersa-personal-storage` Storage bucket or its access policies. My Files uploads/downloads require that private bucket and correctly scoped Storage RLS policies; do not make the bucket public as a workaround.

## 3. Cloudflare Pages configuration

Connect the GitHub repository to Cloudflare Pages and configure:

- Build command: `npm run build`
- Build output directory: `dist`

Configure these environment variables for the appropriate Production and Preview environments:

**Browser-visible Supabase settings**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

**Server-side Pages Functions settings**
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` (secret, if Gemini is enabled)
- `GROQ_API_KEY` (secret, if Groq is enabled)
- `DEFAULT_AI_PROVIDER` (optional; defaults to Gemini)
- `FALLBACK_AI_PROVIDER` (optional)
- `GEMINI_MODEL` and `GROQ_MODEL` (optional model overrides)

The image-generation endpoint also requires a Cloudflare Workers AI binding named `AI` for the Pages Functions runtime. Configure the binding in the Cloudflare Pages project settings. Do not put private API keys in `VITE_` variables.

After deployment, add the exact `*.pages.dev` URL to Supabase Authentication → URL Configuration as the Site URL and an allowed Redirect URL.

## 4. Environment file safety

- Copy `.env.example` to `.env` and replace placeholders locally.
- Never commit `.env`, `.dev.vars`, or any file containing real credentials.
- The Supabase anon/publishable key is designed for browser use; database and Storage security depend on correct RLS policies.
- Never expose a Supabase `service_role` key, database password, or private AI provider key in frontend source or any `VITE_` variable.
- If a real secret is ever committed or exposed, rotate it at its provider and review the repository history.

## 5. Verification

```bash
npm test
npm run build
```

The repository CI workflow runs tests and the production build on pull requests targeting `main`.

## Free-tier and production readiness

Cloudflare, Supabase, and AI provider free tiers have limits and can change. AI requests can incur usage charges depending on provider and plan. Before opening GERSA to a large public audience, complete private Storage bucket policies, server-side rate limits and usage quotas, abuse monitoring, privacy/terms documentation, and operational monitoring. A successful frontend build alone does not verify deployed API configuration or end-to-end production behavior.
