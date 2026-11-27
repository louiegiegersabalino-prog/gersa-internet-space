# GERSA Internet Space — Starter

A React + Vite public website with Supabase email/password authentication.
The first release is a website foundation; cloud file uploads and AI generation
are intentionally not included yet.

## Requirements
- Node.js 20 or newer
- A GitHub account
- A free Cloudflare account
- A free Supabase account

## 1. Run locally
```bash
npm install
cp .env.example .env
npm run dev
```
Open the local URL printed by Vite.

## 2. Create Supabase project
1. Create a project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and the anon/public key
   (or publishable key if shown).
3. Put them in `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. In Supabase → SQL Editor, run `supabase/schema.sql`.
5. In Authentication → URL Configuration, add your eventual Pages URL to
   Site URL and Redirect URLs. During local development add `http://localhost:5173/**`.
6. Keep email confirmation enabled for a public website.

## 3. Push to GitHub
Create a new empty repository named `gersa-internet-space`, then:
```bash
git init
git add .
git commit -m "Initial GERSA website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/gersa-internet-space.git
git push -u origin main
```
Do not commit `.env`. It is excluded by `.gitignore`.

## 4. Deploy free on Cloudflare Pages
1. Sign in at https://dash.cloudflare.com.
2. Open Workers & Pages → Create application → Pages → Connect to Git.
3. Choose the `gersa-internet-space` GitHub repository.
4. Set build command to `npm run build` and output directory to `dist`.
5. Add these environment variables in the Pages project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy. Cloudflare assigns a `*.pages.dev` URL.
7. Copy the exact deployed URL into Supabase Authentication → URL Configuration
   as the Site URL and an allowed Redirect URL.

## Security notes
- The Supabase anon/publishable key is intended for browser use. Database safety
  depends on Row Level Security policies.
- NEVER put a Supabase `service_role` key, database password, or private API key
  in a `VITE_` variable or frontend source.
- Test registration, email confirmation, login, refresh, and logout before launch.
- Add rate limiting, abuse monitoring, privacy policy and terms before inviting
  a large public audience.

## Free-tier limitations
Cloudflare and Supabase free plans have usage limits and can change. Supabase
free projects may pause after a period of inactivity. This starter is suitable
for a prototype/beta, not a guaranteed high-availability global production service.
