# GERSA One Brain capability status

This document separates working integrations from planned capabilities. A workspace label or prompt builder is not proof that a provider is connected.

| Capability | Current implementation | Status |
|---|---|---|
| Text chat and writing | `/api/chat` with shared provider adapters | Implemented |
| Recent conversation context | Authenticated conversation ownership check, recent-message retrieval, and bounded context passed to the selected engine | Implemented in this branch; CI verification pending |
| Code help | Text chat through the configured provider; no dedicated code execution sandbox | Chat assistance only |
| Image generation | Dedicated `/api/image` route using Cloudflare Workers AI binding | Integrated; usage and binding availability apply |
| Story and scene creation | Dedicated Drama Creator workflow and structured persistence | Implemented as a specialist workspace |
| Video creation | Meta Video Generator prompt builder and external handoff | Manual external workflow; no native GERSA video renderer |
| Audio generation or transcription | No native production route verified | Not integrated |
| File understanding | Private file management and storage | AI file reading/grounded retrieval not yet verified |
| Central task orchestration | Separate specialist routes and controls still exist | Not yet unified |
| Offline AI | Public shell caching only | Not integrated |

## One Brain implementation principles

1. Keep one member-facing conversation entry point, while specialist workflows remain internal execution tools.
2. Classify intent locally where possible; do not spend a paid model call just to decide whether a request is text, image, video, or audio.
3. Route only to capabilities marked integrated and verified. Never claim video/audio output if only a prompt or external handoff was produced.
4. Preserve conversation ownership, RLS, quotas, provider transparency, and user consent across every specialist route.
5. Do not send private files or conversation history to a provider unless the member's request requires it and the data path is disclosed.
6. Treat external media handoffs as user-controlled actions; never silently upload private content to another service.
7. Record task type, provider, result status, and usage in a consistent response envelope without exposing secrets.
8. Make retries idempotent and do not charge credits for failed generation. Billing/credits remain future work until implemented and verified.

## Next engineering sequence

- Define one shared task-intent schema and response envelope.
- Add deterministic intent classification with confidence and an explicit fallback to ordinary chat.
- Integrate existing image generation behind the unified chat input only after quota, storage, and failure handling are covered by tests.
- Keep video and audio marked unavailable until native providers, pricing, consent, output storage, and error handling are implemented.
- Add authenticated end-to-end tests for chat, image generation, project creation, file upload/download/delete, and cross-account isolation using dedicated test accounts.
