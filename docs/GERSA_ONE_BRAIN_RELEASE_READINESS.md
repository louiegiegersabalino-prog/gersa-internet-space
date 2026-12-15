# GERSA One Brain — Release Readiness and Capability Boundaries

**Status:** Integrated in PR #87 review branch; not merged. The latest implementation/documentation checkpoint `fc6258f0818c74feaa89417b78fd351726e933a4` passed the full GERSA tests, dependency inspection, and Vite build in CI run #49546473741. The Cloudflare Pages check also completed successfully; the dedicated Pages Preview build was skipped by workflow eligibility.  
**Production status:** Not merged. No production deployment or database migration has been performed by this change.

## 1. Connected workflows in this branch

| Workflow | Implementation | Important boundary |
|---|---|---|
| Conversation, writing, planning, analysis, decision support, code assistance | Existing configured Gemini/Groq and other enabled text adapters through One Brain | Output is provider-generated text/code; generated code is not automatically executed or deployed. |
| Input understanding | V3 language and conservative intent analyzers | Baseline covers English, Filipino and Taglish; it is not universal multilingual understanding. Ambiguous requests should ask for clarification. |
| Image generation | Authenticated Cloudflare Workers AI image handler | Uses existing image quota and private Supabase Storage. Requires the Cloudflare AI binding and configured backend Supabase runtime values. |
| Video assistance | Video prompt director using the configured text provider | Creates a ready-to-paste prompt and manual Meta AI handoff only. It does not render or export video. |
| Web research | Existing Brave Search adapter and evidence-aware research pipeline | Activated only when `BRAVE_SEARCH_API_KEY` is configured. Returns search-result leads/snippets and source URLs; does not crawl full pages, authenticate publishers, or independently verify claims. |
| Generated image history | Private object-path references in chat messages | Requires the included Supabase migration before attachment metadata can persist in the database. Legacy text messages remain supported. |
| Curated dictionary ingestion | Validated seed importer | Ingestion infrastructure only; no dictionary corpus is bundled and it is not a universal translation or language model. |

## 2. Conversation memory — connected, with explicit boundaries
**Latest cross-capability continuity checkpoint:** commit `7b5d4af414390a96028cb9f6e5605b03558ca46c` passed dependency inspection, all 454 automated tests, and the website build in CI run `49548198760`. Cloudflare Pages also reported a successful Preview deployment for this commit: `https://f09f4d5b.gersa-internet-space.pages.dev` (branch URL: `https://feat-gersa-one-brain-live-co.gersa-internet-space.pages.dev`). The separate eligible-Preview workflow was skipped because the PR remains draft; this does not negate the Cloudflare Pages deployment check. Automated unauthenticated page inspection returned `login_required`, so signed-in workspace behavior and the actual mobile/desktop UI still require manual member-session acceptance; deployment success is not a substitute for that check.  


The chat endpoint now loads bounded conversation history from the existing Supabase `ai_conversations` and `ai_messages` tables after authenticating the member and verifying conversation ownership. The browser sends the active conversation ID and exact inserted message ID; the server does not accept a browser-supplied transcript. History is limited to the latest 12 rows, a 6,000-character per-message cap, and an 18,000-character aggregate cap. The current saved user turn is excluded by exact ID, role, and content match so the current prompt is appended only once. Prior turns are forwarded to the Gemini, Groq, OpenAI, and Anthropic text adapters. No new database migration is required for text conversation memory.

**Cross-capability follow-up continuity:** the video-prompt, image-generation, and Brave research handlers now receive bounded prior conversation context when the current request contains explicit reference/follow-up markers in English or Filipino/Taglish (including “that,” “same,” “iyon,” “nito,” “ulit,” and “naman”). The handler uses prior turns only to resolve the current reference; current instructions take priority. Research builds a bounded search query (maximum 400 characters). Image generation remains a new text-to-image request and does not edit existing image pixels or use an uploaded image as a visual reference. Video remains prompt-only and does not render a video. This is deterministic reference carry-forward, not full semantic multimodal memory; ambiguous references may still need clarification, and routing still depends on Input Understanding.

## 3. Capabilities intentionally not represented as complete

The following do not have connected production handlers in this branch: native video rendering, audio generation/transcription, native document-file generation, 3D generation, automated external actions, and dedicated sketch/lettering engines. A text response or prompt is not the same as completing those media operations.

## 4. Required runtime configuration

Keep frontend build variables separate from Pages Functions runtime variables.

- Frontend build: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Pages Functions runtime: encrypted `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
- Text generation: configured provider key(s), such as `GEMINI_API_KEY` and/or `GROQ_API_KEY`, according to the selected provider/fallback configuration.
- Image generation: Cloudflare Workers AI binding `AI`, plus valid backend Supabase runtime configuration for authentication, quota enforcement, and private storage.
- Web research: encrypted `BRAVE_SEARCH_API_KEY`. Without it, Research remains unavailable and must not be presented as connected.
- Image attachment history: apply `supabase/migrations/20261214000100_add_chat_message_attachments.sql` to the intended Supabase project before expecting generated-image references to persist in chat history.

Never place service-role keys in browser variables or paste secrets into chat. Configure Preview and Production independently where the corresponding workflows are enabled.

## 5. Reliability improvements included

- A successful message insert is no longer treated as failed chat delivery solely because the best-effort conversation timestamp update fails.
- Conversation loading uses request sequencing so an older response cannot replace a newer selection; starting a new chat invalidates pending history loads.
- My Files listing uses request sequencing and effect cleanup so stale folder/category results cannot overwrite the current listing.
- Regression tests cover these cases and the Research capability's configured/unconfigured behavior.

## 6. Quotas and costs

This branch does not change the existing fixed one-hour request-count quotas, provider prices, billing, member balances, or credit policy. Research requires a separately configured Brave Search credential and may be subject to that provider's plan, limits, and charges. Check the current provider terms and price before enabling it. No unlimited-use promise is made.

## 7. Validation and acceptance

The repository CI workflow ran dependency installation, `npm audit --audit-level=high`, the full Vitest suite, and the Vite production build on implementation commit `42a948dab7ee5e28d2dac758a86e6453e2342711` in run #49463476703; all steps passed. A documentation-only audit commit `b4e00c2` also passed the same workflow in run #49467253438. The latest documentation reconciliation commit is being revalidated; the separate Pages preview-build workflow remains gated/skipped. Preview deployment and authenticated end-to-end acceptance remain separate checks.

Automated tests/build do not prove that an authenticated phone session, Supabase migration, Cloudflare runtime secret, provider key, or real provider request works. Those require separate Preview acceptance checks. Do not merge or deploy to Production until:
1. Latest branch CI passes.
2. Preview login and chat are tested with valid Preview runtime variables.
3. Image generation, private storage, and reopened image history are tested after the migration is applied to a non-production test project or approved Preview database.
4. Research is tested only after the Brave key is configured and source limitations are displayed.
5. A real-device mobile layout check is performed separately after the user supplies the requested screenshot.

## 8. Rollout guardrails

- This branch does not authorize applying migrations to Production.
- This branch does not authorize merging or deploying to Production.
- Existing mobile layout changes remain separate and are not included in this One Brain branch.
- Preserve the existing quotas and provider selection until separate cost and regression reviews are approved.
