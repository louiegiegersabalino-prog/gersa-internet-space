# GERSA One Brain — Smart Usage & Credit System

**Status:** Proposed design only; not implemented.  
**Scope:** Additive quota and cost-control architecture for the unified One Brain entry point.  
**Safety rule:** This document does not authorize a production migration, provider purchase, billing integration, quota change, or merge.

## 1. Goals

1. Protect shared provider capacity from rapid bursts and sustained overuse.
2. Keep chat availability controls separate from generation credits.
3. Give members a clear view of usage, reset windows, and generation balances.
4. Track real provider cost without inventing prices or promising unlimited usage.
5. Keep all enforcement server-side and scoped to the authenticated member.
6. Preserve current GERSA workflows until a replacement is tested and explicitly approved.

## 2. Verified current behavior (repository code)

The existing implementation is a **fixed one-hour request-count quota**, not a rolling burst window and not a monthly credit wallet:

| Action | Current maximum | Current window |
|---|---:|---:|
| Chat | 30 requests | 1 hour |
| Image | 5 requests | 1 hour |
| Drama | 3 requests | 1 hour |

Evidence: `supabase/migrations/20261211000100_setup_storage_and_ai_rate_limits.sql` defines `consume_ai_usage_limit(text)`; `functions/api/_lib/usage-limit.js` calls it. The database derives the member from `auth.uid()`. The chat, image, and drama routes enforce their respective actions.

Important current limitations:
- The current quota counts requests, not tokens, image resolution, video seconds, or actual provider cost.
- The current window is aligned to fixed hourly boundaries; it is not a true sliding/rolling window.
- The current function consumes a request before provider processing. There is no reservation/settlement/refund lifecycle.
- The current action allow-list is `chat`, `image`, and `drama`. A production video-rendering handler and video credit pool are not established by this code.
- No monthly credit ledger or member-facing credit wallet is established by the inspected implementation.

Do not describe any proposed behavior below as currently available.

## 3. Target model: three independent control layers

### A. Short-term burst protection

Purpose: prevent rapid request spikes without unnecessarily blocking unrelated capabilities.

- Use a server-enforced token-bucket or equivalent rolling-window limiter per authenticated member and action class.
- Configure capacity and refill rate centrally; do not hard-code marketing numbers into the UI.
- Return a safe retry duration and show a countdown when a member must wait.
- Keep the burst limiter independent for chat, image, video, and audio so a chat cooldown does not automatically disable a separately available generation route.
- Add global/provider-level safety limits as a second boundary to protect shared provider capacity.

### B. Rolling usage allowance

Purpose: bound sustained use over a configurable multi-hour period.

- Store timestamped usage events or an equivalent windowed counter that can calculate actual rolling usage.
- Make the window duration and action limits configurable by plan/feature flag.
- Do not promise a reset at a particular time until the exact window policy is implemented and tested.
- Explain the reset/eligibility time using server timestamps, not the phone's local clock.

### C. Separate monthly generation credits

Purpose: account for expensive generation work independently from ordinary text chat.

Proposed separate pools:
- Image generation credits.
- Video generation credits (only after a real video provider/renderer is connected).
- Audio generation credits (only after a real audio handler is connected).

A member may therefore reach a chat burst or rolling limit while an eligible image/video/audio route remains usable, provided that route has its own available capacity, credits, provider configuration, and safety checks. This is a design goal, not a current guarantee.

## 4. Credit accounting requirements

Credits must represent a documented internal accounting unit, not an invented claim that every model call has equal cost.

For each billable generation:
1. Authenticate the member and validate the request.
2. Resolve the capability, provider, model, and current server-side price/cost configuration.
3. Estimate the required units and atomically reserve them before invoking the provider.
4. Use an idempotency key so retries cannot double-reserve or double-charge.
5. Record provider-reported usage/cost when available.
6. Settle the reservation against actual usage according to the published rounding policy.
7. Release/refund unused reserved units only when provider outcome and billing semantics make that safe.
8. If provider outcome is unknown (for example, timeout after request submission), mark the reservation for reconciliation rather than blindly refunding or charging twice.

Required invariants:
- The browser never supplies the authoritative balance, price, cost, or final charge.
- A member cannot spend another member's balance.
- Concurrent requests cannot overspend the same balance.
- Every grant, reservation, settlement, refund, expiry, and administrative adjustment has an auditable ledger entry.
- Repeated callbacks and retries are idempotent.
- No negative balances unless a separately approved policy explicitly allows them.
- Never expose provider secrets, raw upstream errors, prompts, or private signed URLs in quota logs.

## 5. Proposed data model (RFC only; no SQL migration yet)

Potential tables or equivalent structures:
- `ai_credit_accounts`: member, capability, current period, and cached available balance.
- `ai_credit_ledger`: immutable grant/reserve/settle/release/refund/expiry/adjustment entries.
- `ai_generation_reservations`: idempotency key, member, capability, provider/model, estimated units, state, and reconciliation metadata.
- `ai_usage_events`: timestamped action usage for rolling-window calculations.
- `ai_quota_policy_versions`: versioned server-side limits and effective dates.

Every member-owned row must use strict RLS or a server-only access pattern with explicit owner checks. Any privileged service-role access requires a separate security review and must never be exposed to the browser.

## 6. Member experience

The future Usage & Credits panel should show:
- Chat / coding / research rolling usage and next eligible time.
- Image credits remaining this month.
- Video credits remaining this month only when a real video generator is connected.
- Audio credits remaining this month only when a real audio generator is connected.
- Recent generation charges with capability, date, units, and status.
- Clear states for unavailable providers, exhausted credits, cooldown, and pending reconciliation.

Never show fabricated balances such as “1,000+ credits” unless that exact grant is configured, funded, and visible in the ledger. Never label a manual Meta AI prompt handoff as a GERSA video generation charge.

## 7. Cost and rollout safeguards

- Keep GERSA free-first where practical; do not activate paid generation or subscriptions without an approved budget and explicit owner authorization.
- Verify current provider pricing and billing units immediately before implementing each adapter. Prices can change and must not be copied from a social-media screenshot.
- Start with internal cost telemetry and a dry-run estimator; do not charge members during the dry-run stage.
- Introduce one capability at a time, starting with existing image generation. Video/audio credits wait until their actual handlers and provider contracts exist.
- Keep the current fixed-hour quotas active during shadow testing. Compare decisions and costs before considering a migration.
- Publish a clear policy for monthly grant timing, expiry, rollover (if any), refunds, failed jobs, and plan changes before member-facing balances launch.

## 8. Required tests before activation

- Sliding-window/token-bucket boundary and refill behavior under a controlled clock.
- Per-member isolation and cross-member denial.
- Concurrent reservation race cannot overspend a balance.
- Idempotent retries and duplicate provider callbacks.
- Successful generation settles the correct units.
- Validation failure does not reserve credits.
- Provider failure, timeout, and unknown outcome follow safe release/reconciliation rules.
- Chat cooldown does not incorrectly block an independently eligible image route.
- Exhausted image credits do not affect chat or other independent pools.
- No video/audio balance or charge is shown until the corresponding handler is registered and available.
- RLS, API authorization, ledger immutability, and audit-log redaction.
- Existing chat/image/drama quota tests remain passing during migration.

## 9. Delivery phases

1. **Specification and baseline:** document current limits and gather actual provider cost data.
2. **Shadow metering:** calculate proposed burst/rolling decisions and estimated generation cost without changing member behavior.
3. **Image credit pilot:** add reservation/ledger logic behind a disabled feature flag; test on preview and test accounts.
4. **Independent capability pools:** add video/audio only when real handlers, provider contracts, cost data, and tests are ready.
5. **Member usage panel:** expose balances only after ledger correctness and policy review.
6. **Production activation:** separate approval for migration, feature flag, provider spend, billing, and deployment.

## 10. Approval gates

This proposal does **not** change the existing quota SQL or runtime code. Before implementation, review the data model, pricing source, failure/refund policy, and exact member-facing rules. Before production, obtain explicit approval for each database migration, paid provider spend, billing integration, and deployment.
