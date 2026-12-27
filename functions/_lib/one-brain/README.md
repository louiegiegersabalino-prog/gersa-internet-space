# GERSA One Brain Core

This folder contains the provider-neutral orchestration layer shared by AI Assistant and AI Studio.

## Connected workflows

- Authenticated `/api/chat` invokes One Brain after existing Supabase session validation and chat usage-limit enforcement.
- Conversation, creative text, technical assistance, analysis, planning, decision support, and code-generation requests use the existing Gemini/Groq/provider text engine.
- Image requests use the existing authenticated Workers AI image handler and its image quota.
- Video requests produce a structured, ready-to-paste video prompt through the existing text engine. This is prompt preparation only: video rendering/export is not performed by One Brain. The response directs the member to the manual Meta AI handoff at https://www.meta.ai/.

## Input understanding and boundaries

- The current V3 baseline includes Filipino/English/Taglish language detection and a conservative phrase-rule intent analyzer.
- This is not worldwide multilingual semantic understanding. Ambiguous intent should request clarification rather than guess.
- The Central Language Dictionary package remains separate. It currently supports exact normalized lookup of approved entries, but has no reviewed seed lexicons and is not connected to One Brain. Do not invent definitions or imply that missing words do not exist.
- Other specialized slots (audio, research, documents, sketching, drawing, lettering, 3D, automation) remain unavailable until real handlers and tests are added.

## Safety

- Do not trust user-supplied user IDs, approval flags, or ownership identifiers.
- Approval must be derived from a trusted server-side authorization verifier, not a request-body boolean.
- Do not run sensitive or irreversible tools without explicit authorization.
- The production composition accepts an optional server-injected authorization verifier. The current `/api/chat` route does not install one, so approval-required work remains blocked; there is no member-facing approval workflow yet.
- Do not expose internal errors or provider secrets to users.
- Preserve existing authentication, ownership, and usage-limit checks.
