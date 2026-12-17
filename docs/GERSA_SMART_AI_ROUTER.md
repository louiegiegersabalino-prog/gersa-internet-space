# GERSA One Brain — Smart AI Router Foundation

**Status:** Foundation added; production routing remains deliberately conservative.
**Scope:** Existing text providers only. This does not claim that new providers or media-generation engines are connected.

## What we adopt from FreeLLMAPI
- A central provider/model registry with capability and configuration metadata.
- Explicit failure classification before automatic fallback.
- Provider health, latency, quota, and reliability as future routing signals.
- A normalized routing policy that keeps provider-specific details out of the member-facing GERSA identity.
- Clear distinction between configured, verified, eligible, and actually used providers.

## What we do not copy or deploy
FreeLLMAPI describes itself as a personal experimentation/learning proxy, not a production inference substrate. Its aggregated free-token estimates are not a guaranteed GERSA quota. It is single-user by design and does not provide GERSA's required multi-member isolation or billing controls. GERSA therefore adopts selected design patterns, not the proxy service or its pooled provider catalog.

## Current registry
| Provider | Runtime adapter | Capability currently declared | Cost classification | Automatic route |
|---|---|---|---|---|
| Gemini | Existing | Text, conversation | Free-tier availability varies by account/model | Primary |
| Groq | Existing | Text, conversation, JSON | Free-tier availability varies by account/model | Fallback |
| OpenAI | Existing | Text, conversation | Not verified as free; may be paid | Manual selection only |
| Anthropic | Existing | Text, conversation | Not verified as free; may be paid | Manual selection only |

The registry reports only whether a server-side key is configured and the selected model label. It never returns key values. A configured key does not prove that the provider is free, available, compliant for multi-user use, or within quota.

## Safe fallback policy
Automatic fallback is appropriate for transient rate limits, upstream 5xx failures, network failures, unsupported regions, or unavailable models. Authentication failures and invalid requests are not treated as recoverable automatic-fallback conditions. The explicit FALLBACK_AI_PROVIDER setting is honored only when it names a configured provider approved for free-first automatic fallback (currently Groq). Paid or cost-unverified providers are never accepted as automatic fallback targets.

The router must not:
- silently select a paid or cost-unknown provider;
- claim a free tier or quota without current provider/account verification;
- send private files or conversation data to a new provider without consent and a documented privacy review;
- treat multiple model agreement as proof of truth;
- claim image, audio, or video generation through a text-only adapter.

## Next implementation stages
1. Admin-only provider registry UI with configured state, verified cost status, capabilities, and last verification date. Never expose secrets or self-audit controls to ordinary members.
2. Durable quota/health ledger with per-provider, per-model, and per-key scope. Do not rely on Cloudflare isolate memory for authoritative counters.
3. Task capability router that sends each modality only to implemented and tested adapters.
4. Cost/consent guard that blocks paid or unknown-cost routes by default unless explicitly approved.
5. Observability for request ID, provider/model, latency, outcome, retry reason, and cost classification; never log prompts, API keys, access tokens, or private file contents by default.

## Acceptance gates
- Existing Gemini primary and Groq fallback tests remain green.
- Unknown providers are rejected.
- Registry output contains no credentials.
- Paid/unknown providers are not selected by automatic routing.
- Retryable failures are distinguished from authentication and request errors.
- No database migration, billing, new provider key, external upload, paid API, or production deployment is activated by this foundation.