# GERSA One Brain Core

This folder contains the provider-neutral orchestration layer shared by AI Assistant and AI Studio.

## Connected workflows

- Authenticated `/api/chat` validates the Supabase session and conversation ownership, prepares/routes the request through One Brain, applies the applicable quota, then executes the prepared capability.
- Story & Scene Creator uses the dedicated `drama_generation` One Brain capability; it prepares the request, checks the authenticated drama quota, executes the provider handler, then persists the validated project/episode/character/scene package.
- Conversation, creative text, technical assistance, analysis, planning, decision support, and code-generation requests use the member-approved Gemini/Groq text engines.
- Image, sketching, drawing, and lettering requests use the authenticated Workers AI image handler when the Workers AI binding is configured; the image handler enforces its own image quota, so the same request does not also consume chat quota.
- Research is connected when `BRAVE_SEARCH_API_KEY` is configured. It returns preliminary Brave Search leads/snippets, not independently verified facts or full-page research.
- Video requests produce a structured, ready-to-paste video prompt through the existing text engine. This is prompt preparation only: video rendering/export is not performed by One Brain. The response directs the member to the manual Meta AI handoff at https://www.meta.ai/.

## Input understanding and boundaries

- The current V3 baseline includes Filipino/English/Taglish language detection and a conservative phrase-rule intent analyzer.
- This is not worldwide multilingual semantic understanding. Ambiguous intent should request clarification rather than guess.
- The Central Language Dictionary package remains separate. It currently supports exact normalized lookup of approved entries, but has no reviewed seed lexicons and is not connected to One Brain. Do not invent definitions or imply that missing words do not exist.
- Audio, document creation, 3D design, and workflow automation remain unavailable until real handlers and tests are added.

## Safety

- Do not trust user-supplied user IDs, approval flags, or ownership identifiers.
- Approval must be derived from a trusted server-side authorization verifier, not a request-body boolean.
- Member APIs allow only Gemini and Groq. OpenAI and Anthropic adapters remain internal-only until separately approved.
- Cross-provider fallback is disabled unless the server-side `GERSA_ALLOW_PROVIDER_FALLBACK` flag is exactly `true`; only recoverable Gemini failures may fall back to configured Groq. Ambiguous network failures/timeouts never trigger a second provider call.
- The chat flow is prepare → capability-specific quota check → execute. Clarification, unavailable-capability, and pending-approval results do not consume usage allowance.
- `system` and `automation` capabilities always require a trusted server-side approval verifier, regardless of caller-supplied registration flags.
- Do not run sensitive or irreversible tools without explicit authorization.
- The production composition accepts an optional server-injected authorization verifier. The current `/api/chat` route does not install one, so approval-required work remains blocked; there is no member-facing approval workflow yet.
- Do not expose internal errors or provider secrets to users.
- Preserve existing authentication, ownership, and usage-limit checks.
