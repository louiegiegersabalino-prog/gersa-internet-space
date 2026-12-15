# GERSA Final Pre-Copilot Audit

**Audit date:** 2026-12-15  
**Audited PR:** #87 — Connect GERSA One Brain core to the live chat endpoint  
**Implementation head inspected:** `42a948dab7ee5e28d2dac758a86e6453e2342711`  
**Latest documentation/PR head at audit refresh:** `835693d05999a2a61294766647670d1da03731ab`  
**Base:** `main`  
**Disposition:** Ready for independent Copilot review; not approved for production release.

## Executive result

The implementation and its changed-file surface were inspected across the One Brain core, production composition, intent router, Input Understanding V3 adapter, chat/image/drama APIs, provider adapters, quota enforcement, Supabase configuration, storage helpers, My Files, drama persistence, Meta Video handoff, migrations, tests, Wrangler configuration, and release-readiness documentation.

The implementation code was inspected at `42a948dab7ee5e28d2dac758a86e6453e2342711`; subsequent commits on `835693d05999a2a61294766647670d1da03731ab` updated audit/release documentation. The latest GitHub Actions run for the current PR head is `49467552405`; `GERSA tests and build` completed successfully, including dependency installation, vulnerability audit, tests, and production build. The separate Pages preview-build workflow run `49467552305` was skipped by its gate. Cloudflare's deployment bot separately reported a successful Preview deployment for commit `835693d` at `https://e7b30d92.gersa-internet-space.pages.dev` and the branch Preview at `https://feat-gersa-one-brain-live-co.gersa-internet-space.pages.dev`. An unauthenticated inspection attempt returned `login_required` for both URLs, so the signed-in experience and runtime behavior remain unverified. Automated CI and a successful deployment are not proof of authenticated end-to-end behavior.

## Verified implementation

- **One Brain routing:** the chat API authenticates the member, validates the message/provider, applies the chat quota, creates the production One Brain composition, then routes using the V3 understanding result.
- **Text providers:** Gemini/Groq adapters exist; Groq is the configured fallback path when enabled. The fallback logic is bounded to configured fallback or recognized Gemini location/capacity/server/model/network failures.
- **Image generation:** authenticated Workers AI generation checks prompt length, binding availability, and image quota before calling the model. The image API returns generic unexpected-error messages and only allows bounded retry hints.
- **Image persistence:** generated PNG bytes are validated and saved into the member-owned private Storage path. Chat references use a signed URL only after checking the authenticated member and path ownership.
- **Chat reliability:** message insertion is authoritative; a best-effort conversation timestamp update does not abort the AI request. Stale conversation responses are ignored. Missing optional attachment columns trigger a legacy text-only query fallback.
- **Research:** Brave Search is enabled only when its key exists. Search metadata and snippets are treated as leads; the pipeline explicitly does not assert verified claims or independently authenticate publishers.
- **Drama Creator:** the endpoint authenticates the member, validates inputs, enforces quota, normalizes generated JSON, persists project/episode/characters/scenes, and attempts cleanup if later persistence fails. The schema uses owner-scoped RLS and cascading foreign keys.
- **My Files:** uploads enforce a 50 MB limit and an allowlist of MIME types; list operations are paginated; request sequencing prevents stale listings from overwriting the current folder/category.
- **Meta Video Generator:** this is manual prompt preparation and provider handoff. It does not render or automatically save third-party media.
- **Database quota function:** the fixed-window counters use an atomic upsert, per-user/action keys, a restricted security-definer function, and explicit grants to authenticated users.
- **Configuration:** Wrangler declares the Pages output directory and Workers AI binding. Frontend VITE variables and Pages Functions runtime Supabase variables are separate.

## Findings and remaining limitations

### Medium scope gap — One Brain does not yet orchestrate every Studio workspace

PR #87 connects One Brain to the shared AI chat endpoint used by the AI Studio conversation and the assistant chat surface. It does **not** yet make every specialist workspace a One Brain capability:

- `functions/api/drama/generate.js` still calls `runEngine` directly and performs its own structured generation/persistence workflow; it is not dispatched through the One Brain capability registry.
- `src/components/MetaVideoGenerator.jsx` builds a prompt locally and opens a third-party provider; it does not call the One Brain endpoint.
- The Language Dictionary package is not wired into the production Input Understanding V3 baseline shown in this branch; the current baseline registers language and intent analyzers only.

This is not a reason to claim the current workflows are broken. It is a material gap against the long-term requirement that all GERSA creation workspaces share one orchestration brain. Copilot should review whether the next safe phase should register Drama Creator as a structured One Brain capability, route the Meta prompt workflow through One Brain, and integrate the dictionary deliberately. Do not make those architectural changes as part of an audit-only pass without separate regression tests and approval.

### Low severity / improvement candidates

1. **Generated image object-name collision:** `src/lib/generated-image-storage.js` uses millisecond timestamp-only object names with `upsert: false`. Two image saves by the same member in the same millisecond could collide. A random UUID suffix would remove this edge case. This is low probability and does not bypass ownership checks.
2. **Research evidence boundary:** the pipeline uses Brave result descriptions/snippets and URL metadata; it does not fetch full article pages or authenticate publisher identity. The UI/API copy must continue to call these unverified research leads, not confirmed findings.
3. **Provider comparison freshness:** the Meta Video workspace includes third-party plan/credit descriptions. Provider plans and regional availability can change; re-check the provider's current official pricing before relying on any displayed free-credit statement.
4. **My Files error wording:** storage errors are displayed to the signed-in member. Review whether all surfaced provider/database messages are suitable for end users; no secret key is intentionally returned by the current code.
5. **Intent coverage:** explicit English/Filipino/Taglish phrases route image/video/code intents. This is not exhaustive language understanding. Unregistered sketching, drawing, lettering, audio, document, 3D, and automation handlers correctly remain unavailable rather than pretending completion.

### Release blockers / manual acceptance still required

- Verify Preview Pages Functions runtime variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`; these are distinct from frontend build variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Verify the Cloudflare Workers AI binding `AI` is enabled in the Preview environment.
- Verify the required Gemini/Groq provider keys and fallback configuration without exposing their values.
- Configure `BRAVE_SEARCH_API_KEY` only if Research is intended to be enabled; verify its provider plan/cost first.
- Apply `supabase/migrations/20261214000100_add_chat_message_attachments.sql` to an approved non-production/test Supabase project, then test generated-image chat history reopening. The legacy text-only fallback exists until this migration is applied.
- Complete authenticated Preview acceptance for sign-in, chat, conversation restore/switch, image generation, My Files preview/download/delete, research, and Drama Creator. The Preview deployment exists, but unauthenticated inspection returned `login_required`; a signed-in session is still required to validate the application.
- Test third-party Meta/Runway handoff manually and verify current pricing/availability before generation.
- Complete the separate real-device mobile layout review when the user can provide the requested phone screenshot. PR #88 remains separate and must not be mixed into this One Brain PR.

## Scope guardrails

- No Production merge or deployment is authorized by this audit.
- No Production database migration or secret change is authorized by this audit.
- Existing quotas remain 30 chat, 5 image, and 3 drama requests per fixed one-hour window; this audit does not change them.
- No credit wallet, paid generation billing, unlimited-use plan, native video rendering, native audio generation/transcription, native document-file export, 3D generation, or general-purpose external automation is claimed as implemented.
- The mobile layout work in PR #88 is outside this audit and must remain separate.

## Suggested independent Copilot review prompt

Review the complete diff of PR #87 against `main` at the latest head. Do not modify files, push commits, merge, deploy, apply migrations, or change secrets. Inspect security, authorization/RLS assumptions, quota accounting, concurrency/race conditions, provider fallback behavior, API error handling, Supabase schema compatibility, storage path ownership, data persistence/rollback, React state lifecycle, accessibility, and test gaps. Run the full test suite and production build if available. Return findings ordered by severity with exact file/line references, reproduction conditions, and proposed minimal fixes. Explicitly separate confirmed defects from speculative risks and from manual Preview acceptance items. Verify that the stated capability boundaries are accurate and that no unavailable media capability is presented as completed.
