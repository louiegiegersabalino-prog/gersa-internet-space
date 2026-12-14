# GERSA One Brain Core

This folder contains the provider-neutral orchestration layer shared by AI Assistant and AI Studio.

## Composition

- `createOneBrain()` accepts an understanding function and registered capability handlers.
- `createInputUnderstandingAdapter()` adapts the GERSA Input Understanding V3 pipeline.\n- `createBaselineInputUnderstanding()` composes the existing Filipino/English/Taglish language analyzer with the new conservative English/Filipino intent analyzer.
- The adapter requires a non-empty, reviewed analyzer registry and a successful structured pipeline result.
- `routeOneBrainIntent()` routes only structured intent; it never guesses from raw prompt keywords.
- `createOneBrainPlan()` creates a deterministic execution plan and carries review requirements.\n- `createCapabilityRegistry()` provides a validated registry for conversation, research, image/video, code, sketching, drawing, lettering, audio, documents, 3D, automation, and other capability slots. Unregistered slots are explicitly marked `not_connected`.
- Capability handlers are injected; the core does not assume that an unregistered capability exists.

## Important integration boundary

The current V3 baseline includes language detection for Filipino/English/Taglish and a conservative phrase-rule intent analyzer. It is not worldwide multilingual semantic understanding, does not provide deep semantic reasoning, and intentionally asks for clarification when intent evidence is ambiguous. The adapter is a tested baseline integration seam, not a claim that full natural-language understanding is already operational. A production composition must supply reviewed analyzers before it can be enabled.

The authenticated `/api/chat` endpoint now invokes this core after the existing Supabase session validation and chat usage-limit check. The existing Gemini/Groq/provider engine remains the response handler for registered text capabilities. Image, video, audio, and other specialized handlers remain unavailable until connected and tested. The frontend continues to use the existing chat endpoint; do not bypass auth, quota, ownership, or usage-limit checks.

## Safety

- Do not trust user-supplied user IDs, approval flags, or ownership identifiers.
- Approval must be derived from the injected trusted server-side authorization verifier, not a request-body boolean.
- Do not run sensitive or irreversible tools without explicit authorization.
- Do not expose internal errors or provider secrets to users.
- Keep unavailable capabilities explicitly unavailable.
