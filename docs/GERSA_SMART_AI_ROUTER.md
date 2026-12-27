# GERSA One Brain — Free-First Smart Router

## Scope

This module routes only through the existing Gemini, Groq, OpenAI, and Anthropic text adapters. The registry describes implemented adapter capabilities; it does not claim that unimplemented image, audio, or video routes are connected.

## Provider registry

| Provider | Adapter | Cost status | Automatic role |
|---|---|---|---|
| Gemini | Existing | Free-tier availability varies by account and model | Primary |
| Groq | Existing | Free-tier availability varies by account and model | Fallback candidate, subject to owner approval |
| OpenAI | Existing adapter | Not verified as free; may be paid | Disabled for member APIs pending owner approval |
| Anthropic | Existing adapter | Not verified as free; may be paid | Disabled for member APIs pending owner approval |

The registry returns only configured/not-configured state and model metadata. It never returns API-key values. A configured key does not prove free usage, quota, account eligibility, or billing approval.

The existing `claude` alias resolves to the Anthropic provider identity internally. The member chat and Drama Creator APIs reject `claude`, OpenAI, and Anthropic until the owner separately approves their availability.

## Fallback policy

Cross-provider fallback is disabled unless the server-side environment flag is exactly:

```text
GERSA_ALLOW_PROVIDER_FALLBACK=true
```

Even with that flag enabled, the current automatic fallback is limited to:

- Gemini as the selected primary provider;
- Groq as the only eligible fallback candidate;
- a configured Groq API key;
- a recoverable, explicit provider failure: rate limit, upstream 5xx, unavailable model, or unsupported region.

Authentication, forbidden, invalid-request, unknown, and other non-recoverable failures remain visible and do not trigger fallback. Generic network timeouts/errors are treated as ambiguous because the upstream may have accepted the request; they do not trigger a second provider call. OpenAI and Anthropic are not automatic fallback targets. API-key presence is never treated as proof of a free tier or owner consent.

The approval flag is not enabled by this code change. No environment variable, API key, billing setting, Supabase data, or production deployment setting is changed.

## Failure classification and logging

Failures are normalized into safe categories for routing. Logs include provider, failure category, and bounded error name only; they do not intentionally log prompt content, credentials, or raw upstream response bodies.

## Verification gates

- Provider metadata does not expose secret values.
- Unknown provider names are rejected.
- The `claude` alias continues to use the existing Anthropic adapter.
- Automatic fallback requires explicit server-side approval and only targets configured Groq.
- Authentication and invalid-request failures never trigger fallback.
- Tests and build must pass before merge.
- CI success is not proof of production deployment; deployment remains separately gated.
