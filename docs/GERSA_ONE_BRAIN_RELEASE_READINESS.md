# GERSA One Brain — Release Readiness and Capability Boundaries

**Status:** Integrated in PR #87 review branch; not merged. The audited implementation commit `42a948dab7ee5e28d2dac758a86e6453e2342711` passed full CI run #49463476703. Subsequent documentation-only commits are subject to the latest branch CI before review.  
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

## 2. Capabilities intentionally not represented as complete

The following do not have connected production handlers in this branch: native video rendering, audio generation/transcription, native document-file generation, 3D generation, automated external actions, and dedicated sketch/lettering engines. A text response or prompt is not the same as completing those media operations.

## 3. Required runtime configuration

Keep frontend build variables separate from Pages Functions runtime variables.

- Frontend build: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Pages Functions runtime: encrypted `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
- Text generation: configured provider key(s), such as `GEMINI_API_KEY` and/or `GROQ_API_KEY`, according to the selected provider/fallback configuration.
- Image generation: Cloudflare Workers AI binding `AI`, plus valid backend Supabase runtime configuration for authentication, quota enforcement, and private storage.
- Web research: encrypted `BRAVE_SEARCH_API_KEY`. Without it, Research remains unavailable and must not be presented as connected.
- Image attachment history: apply `supabase/migrations/20261214000100_add_chat_message_attachments.sql` to the intended Supabase project before expecting generated-image references to persist in chat history.

Never place service-role keys in browser variables or paste secrets into chat. Configure Preview and Production independently where the corresponding workflows are enabled.

## 4. Reliability improvements included

- A successful message insert is no longer treated as failed chat delivery solely because the best-effort conversation timestamp update fails.
- Conversation loading uses request sequencing so an older response cannot replace a newer selection; starting a new chat invalidates pending history loads.
- My Files listing uses request sequencing and effect cleanup so stale folder/category results cannot overwrite the current listing.
- Regression tests cover these cases and the Research capability's configured/unconfigured behavior.

## 5. Quotas and costs

This branch does not change the existing fixed one-hour request-count quotas, provider prices, billing, member balances, or credit policy. Research requires a separately configured Brave Search credential and may be subject to that provider's plan, limits, and charges. Check the current provider terms and price before enabling it. No unlimited-use promise is made.

## 6. Validation and acceptance

The repository CI workflow ran dependency installation, `npm audit --audit-level=high`, the full Vitest suite, and the Vite production build on implementation commit `42a948dab7ee5e28d2dac758a86e6453e2342711` in run #49463476703; all steps passed. A documentation-only audit commit `b4e00c2` also passed the same workflow in run #49467253438. The latest documentation reconciliation commit is being revalidated; the separate Pages preview-build workflow remains gated/skipped. Preview deployment and authenticated end-to-end acceptance remain separate checks.

Automated tests/build do not prove that an authenticated phone session, Supabase migration, Cloudflare runtime secret, provider key, or real provider request works. Those require separate Preview acceptance checks. Do not merge or deploy to Production until:
1. Latest branch CI passes.
2. Preview login and chat are tested with valid Preview runtime variables.
3. Image generation, private storage, and reopened image history are tested after the migration is applied to a non-production test project or approved Preview database.
4. Research is tested only after the Brave key is configured and source limitations are displayed.
5. A real-device mobile layout check is performed separately after the user supplies the requested screenshot.

## 7. Rollout guardrails

- This branch does not authorize applying migrations to Production.
- This branch does not authorize merging or deploying to Production.
- Existing mobile layout changes remain separate and are not included in this One Brain branch.
- Preserve the existing quotas and provider selection until separate cost and regression reviews are approved.
