# GERSA One Brain Code Audit — 2026-12-16

## Scope and evidence

Read-only source review of PR #93 branch `integration/one-brain-admin-mobile` at commit `b56e6d2d0ea8083675f39478cd38889d4781059a`.

Reviewed:
- One Brain production composition, core, router, capability registry, input-understanding adapter, and planner.
- Authenticated chat and image API paths, quota enforcement, and quota SQL migration.
- Self-Audit middleware, endpoint authorization, admin route rendering, shared chat UI, and relevant regression tests.

The latest PR head has a successful `GERSA tests and build` workflow. The Cloudflare Pages preview workflow is skipped by its repository enablement gate. This report is source-level review only; it is not a live deployment, mobile-browser, authenticated admin, or live Supabase verification.

## Confirmed working design in source

- Chat requests authenticate through Supabase before processing.
- Conversation history is loaded only after checking that the conversation belongs to the authenticated user; the query is bounded to 12 recent messages and the normalized context is capped at 18,000 characters.
- One Brain routes connected text/code, image, video-prompt, and optionally research workflows through a common request path.
- Image generation is registered only when the Cloudflare Workers AI `AI.run` binding exists. The image handler also checks the authenticated member's image quota.
- Video requests create a prompt for manual Meta AI handoff; source code explicitly says it does not render or export video.
- Audio, document creation, 3D design, and automation are recognized as separate capability IDs but have no production handlers connected.
- Self-Audit authorization is checked server-side against verified Supabase `app_metadata.role === "admin"` in both middleware and endpoint. Member-editable `user_metadata.role` is not trusted.
- The member UI uses one shared composer and message renderer. The Admin Dashboard is a separate route and is not included in member workspace navigation.

## Findings and remaining work

### P1 — Quota is consumed before One Brain determines whether the requested capability can run

In `functions/api/chat.js`, `enforceUsageLimit(action: "chat")` runs before Input Understanding and capability routing. As a result, a request that only needs clarification, or maps to an unconnected capability such as audio/document/3D/automation, still consumes one hourly chat allowance even though no provider work is completed.

Image requests additionally consume the separate image quota in `functions/_lib/image-generation.js`. That may be an intentional two-dimensional limit, but the policy should be explicit and tested.

Recommended next step: separate request classification from execution, then apply the appropriate quota immediately before an available capability executes. Preserve fail-closed behavior and do not execute provider work before quota approval.

### P1 — Live image generation remains unverified

The code correctly checks for `env.AI.run` and returns a safe unavailable response when the binding is missing. Source configuration and a successful Vite build do not prove the binding is attached to the deployed Cloudflare Pages environment.

Required acceptance test: authenticated member sends a natural-language image request on a deployed preview; Workers AI returns an image; the client displays it; private storage saves it under the member's own path; My Files can retrieve it. Do not apply the optional attachment migration without explicit approval.

### P2 — Input Understanding is a bounded baseline, not full semantic intelligence

The current production baseline loads the Filipino/English/Taglish language analyzer and conservative phrase-rule intent analyzer. The router also uses explicit phrase patterns for image, video, code, audio, document, 3D, and automation intents. This is a useful conservative foundation, but it is not a general multilingual semantic model and may miss paraphrases or ambiguous requests.

Recommended next step: add table-driven Filipino, Taglish, and English routing tests for common real user phrasing, including negative tests to prevent ordinary writing/planning requests from being misrouted to image generation.

### P2 — Self-Audit is a bounded heuristic scan, not a complete security scanner

The source scan selects up to 40 files (with priority paths) and uses regex checks for a limited set of patterns. It does not perform dependency analysis, full data-flow analysis, browser interaction testing, or live database policy verification. The endpoint itself clearly labels its checks as read-only and disclaims those limits; keep that distinction visible in the admin UI.

### P2 — Acceptance testing is still blocked by preview access/deployment

The preview workflow is skipped by the repository deployment gate, and the previous preview path was behind Cloudflare Access. Therefore signed-in phone behavior, member denial/admin access, deployed Workers AI binding, and real workspace interactions remain unverified. Do not disable Access or change policies as an audit shortcut.

## Recommended order

1. Decide and implement the quota policy for clarification/unavailable capability requests.
2. Obtain a preview deployment through the approved repository/Cloudflare process without changing production or Access policy.
3. Run the authenticated member mobile acceptance tests and authorized admin/member boundary tests.
4. Verify the Workers AI image path and private My Files storage.
5. Expand phrase-routing regression coverage before connecting audio, documents, 3D, or automation.

## Change and billing safety

This audit made no application-code changes, database changes, role changes, Cloudflare Access changes, production deployments, or paid provider calls. No paid service is required to complete the next source-level fixes.
