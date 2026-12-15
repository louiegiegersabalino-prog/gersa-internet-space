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

### Confirmed functional gap — persistent history is not sent as model context

A follow-up inspection of the current PR head `ade07ae6714e2f3d5544653a6ca4b7192d816ae7` confirmed that saved chat history is restored in the React UI, but previous turns are not supplied to the response engine:

- `src/App.jsx` inserts the current user message into `ai_messages`, but the `/api/chat` request body sends only `message` and the optional provider. It does not send the active conversation ID.
- `functions/api/chat.js` accepts optional `sessionId` and `projectId` only for Input Understanding. It does not load prior conversation messages.
- `functions/_lib/one-brain/production.js` defines `textHandler({ message })` and calls `runEngineFn({ provider, message, env })`; no prior-turn transcript reaches Gemini/Groq.
- `functions/_lib/one-brain/core.js` forwards a generic context to the capability handler, but that context currently contains no conversation transcript.

Therefore persistent storage/history works as a UI feature, but conversational continuity across turns is not implemented. This is a confirmed functional gap, not a data-isolation defect. Do not describe the current feature as conversational memory.

**Safe implementation plan for a separate tested change:** pass the active conversation UUID from the UI; validate its format; after authenticating the bearer token, load a bounded number of prior `role/content/created_at` rows from `ai_messages` using the member's bearer token and anon key (never a service-role key); constrain by both conversation ID and authenticated user ID and rely on RLS; exclude the current turn or deduplicate it; cap message count and total characters; pass the normalized transcript through One Brain context to every supported text provider; preserve provider-specific system instructions; and add tests for ownership isolation, missing/deleted conversations, chronological ordering, truncation, current-turn duplication, and provider serialization. If history retrieval fails, fail safely or explicitly fall back to single-turn behavior without leaking data. Do not trust arbitrary client-supplied transcript content.

This follow-up is an audit finding only. No runtime code, database migration, secrets, or Production environment was changed in this audit pass.


### Additional implementation guard — exclude the just-saved current user turn

The UI's `sendChat` flow calls `saveChatMessage(conversationId, "user", message)` before it sends the `/api/chat` request. Therefore, a server-side history query that simply loads the latest messages will include the current user prompt. The implementation must remove exactly that just-saved row before appending the current request as the final user turn; otherwise the model sees the same prompt twice. Do not blindly remove all matching text because a member may intentionally repeat a question in an earlier turn. A safe implementation can select the most recent rows, identify only the newest row when its role is `user` and its content exactly matches the current request, remove that one occurrence, then append the current request once. Add a regression test where the same text appeared in an older turn and is sent again now.

The latest audit-document commit `a260d69c7dedab2c9e736868daa78d33f8453ed3` has now completed `GERSA tests and build` successfully (run `49489721673`). The Pages Preview build workflow remains skipped; this does not establish a new Preview deployment.


### Implementation status update — conversation memory connected in PR #87

The historical gap above was addressed in the PR branch after the original audit finding. At the current implementation checkpoint:

- src/App.jsx sends the active conversation ID and the exact database ID returned when the current user message is inserted.
- functions/api/chat.js authenticates first, checks conversation ownership with the member bearer token and anon key, then reads only messages constrained by both conversation ID and authenticated user ID. It does not accept a client-supplied transcript.
- History is bounded to the most recent 12 rows and 18,000 characters, with a 6,000-character per-message cap.
- The exact current message row is excluded by matching its database ID, role, and content. Older identical prompts remain in history. Older clients without a message ID use the guarded text-match fallback.
- One Brain forwards the bounded context to Gemini, Groq, OpenAI, and Anthropic adapters. Gemini uses stateless Interactions API steps with store=false; other supported adapters use their respective chat message formats.
- Regression tests cover owner-scoped history, foreign conversation rejection, malformed message IDs, duplicate-turn handling, One Brain context forwarding, and provider serialization.

The latest verified GERSA tests and build run for commit 5bf2a83e5d0600f178c91ac423ef489d9c6b38b1 completed successfully, including dependency inspection, tests, and website build. The Cloudflare Pages check was still in progress at the time of this note, and the dedicated Pages Preview build remained skipped. This is code/CI verification only: signed-in Preview acceptance is still outstanding.

No Production merge/deployment, Production secret change, or Production database migration was performed or authorized.


### Current PR #87 checkpoint — cross-capability follow-up continuity

At commit `b1e58c8a63073eff4c8fe0dce476bfc54a1f0cc0`, One Brain passes bounded prior conversation context to the video-prompt, image-generation, and Brave research handlers when the current request contains explicit English/Filipino follow-up markers. Research query expansion is capped at 400 characters. Image requests remain new text-to-image generation and do not edit prior image pixels or use an uploaded image as a visual reference. Video remains prompt-only. This is reference carry-forward, not full semantic multimodal memory; ambiguous requests can still require clarification.

Regression coverage includes video context, image prompt context, and bounded research follow-up queries. CI run `49547831000` passed dependency inspection, all 453 tests, and the website build. Cloudflare Pages deployed a Preview for that commit at `https://dc0a99f8.gersa-internet-space.pages.dev`. A later documentation-only checkpoint `89560f5` updated release-readiness notes; its validation was still running at the time of this audit update. Unauthenticated Preview inspection returned `login_required`; signed-in runtime and mobile/desktop visual acceptance remain outstanding.

PR #87 remains draft and unmerged. No Production deployment, Production secret changes, or Production database migrations were performed.
