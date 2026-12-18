# Video Job Reservation — Quota and Concurrency Review

**Review date:** 18 December 2026  
**Scope:** Review of the current GERSA Video Generator PR #94 branch. This document records the existing quota findings and the implemented-but-not-applied reservation migration. It does not add a live API endpoint, enable a provider, or apply any Supabase migration.

## Current verified state

### Existing AI quota implementation

The migration `supabase/migrations/20261211000100_setup_storage_and_ai_rate_limits.sql` defines `public.ai_usage_windows` and `public.consume_ai_usage_limit(p_action)`.

- The existing action allowlist is `chat`, `image`, and `drama`. There is no `video` action.
- Current fixed-window limits are 30 chat, 5 image, and 3 drama requests per hour per authenticated user.
- The RPC derives the member from `auth.uid()`, rejects unauthenticated calls, and is executable by `authenticated` only.
- The upsert increments `request_count` before returning whether the request is allowed. A request that exceeds the limit is also counted.
- The current quota helper fails closed when the RPC is unavailable or malformed.
- Chat and Drama call quota enforcement before provider execution. Image generation calls it inside `generateImageForAuthenticatedUser`, also before the Workers AI image call.
- There is no reservation identifier, refund/release operation, provider-success settlement, or quota rollback when a provider fails after the increment.

**Implication:** this existing fixed-window counter is not a safe video-job reservation system. Do not reuse it by simply adding `video` to its action list: video jobs are asynchronous, can remain active for a long time, can be retried, and need idempotency plus concurrency coordination.

### Current video job schema

The PR migration `20261217000100_create_video_render_jobs.sql` defines an owner-scoped job table with a unique `(user_id, idempotency_key)`, a unique provider task ID, lifecycle status, and output metadata.

- Members receive SELECT only under an owner-scoped RLS policy; client writes are revoked.
- Provider/model are constrained to `bigmodel` / `cogvideox-flash`.
- The schema has an active-job index, but an index does not enforce a per-user or global concurrency cap.
- The new migration `supabase/migrations/20261218000100_video_job_reservation_gate.sql` adds a dormant policy row and a service-role-only `reserve_video_render_job(...)` RPC. It serializes claims on the singleton policy row, checks idempotency and ownership, enforces configured per-user/global active-job limits, and inserts a queued job atomically.
- The policy is seeded disabled with both limits NULL. Missing/disabled policy returns `VIDEO_GENERATION_DISABLED`; no quota or concurrency values are invented.
- This migration is not yet applied to the remote Supabase project. Its current regression tests inspect SQL source patterns; they are not a substitute for executing PostgreSQL concurrency tests against a disposable database.
- Existing request validation and ownership helpers are unit-tested, but are not yet wired into a live endpoint.
- Ownership validation must also confirm that the selected scene belongs to the selected project and the same authenticated user.

### Server credential boundary

The current README documents `SUPABASE_URL` and `SUPABASE_ANON_KEY` for Pages Functions. It does not document a `SUPABASE_SERVICE_ROLE_KEY`. The video table intentionally denies client INSERT/UPDATE/DELETE, so a future server writer needs a server-only privileged database credential or an equivalently restricted server-side database function.

Do not create or request that secret as part of this review. Before implementation, verify the exact privilege model and confirm the owner-approved server-only secret setup. Never fall back to the anon key for privileged writes, and never expose a service-role key to Vite/browser code.

## Required reservation contract before provider integration

The future implementation must make these operations atomic and server-owned:

1. **Validate:** authenticate the member; strictly validate request fields; verify project and scene ownership and their relationship; choose provider/model only from server constants.
2. **Idempotency:** reserve using the authenticated user plus client-generated UUID idempotency key. A repeated key must return the original job/reservation and must not consume another quota unit or submit another provider task.
3. **Capacity reservation:** in one database transaction, check the configured policy, claim the required per-user/global capacity, and create or return the job. Concurrent requests must not exceed the configured limits.
4. **Submission boundary:** mark the job as submitting before contacting the provider. Record provider task ID only after a valid provider response. Never trust a client-supplied task ID or status.
5. **Failure handling:** release capacity only when it is certain that no provider task was created. If the network outcome is ambiguous after submission, keep the job in a recoverable submitting/unknown state and reconcile it; do not blindly release and resubmit.
6. **Completion:** release active concurrency exactly once when the job reaches a terminal state. Keep quota/accounting events idempotent so duplicate polls/webhooks cannot double-release.
7. **Recovery:** use a bounded lease/heartbeat or reconciliation process for abandoned jobs. Do not expire a job merely because one browser tab closed.
8. **Audit:** log safe request/job IDs, state transitions, and error codes only. Never log prompts, tokens, API keys, signed URLs, raw media, or provider response bodies containing private data.

## Policy values must not be invented

The repository does not specify an approved video quota, maximum active jobs per member, global concurrency cap, daily allowance, output-duration budget, or retention period. Do not silently invent these values or copy the chat/image/drama limits to video.

Before enabling a real provider, policy values must be explicitly chosen from verified provider entitlements and the intended free-first operating budget. They should be server-side configuration, validated as positive bounded integers, with safe disabled behavior when missing or invalid. A missing policy must never mean unlimited capacity.

## Implemented reservation foundation (migration pending review/application)

The branch now contains a first reservation foundation. It uses a transaction-safe design with:

- a singleton server-only policy row holding explicit per-user and global active-job limits;
- a row lock (`FOR UPDATE`) to serialize all reservations and prevent two requests from claiming the same final slot;
- a single server-only RPC that performs the idempotent check, ownership checks, capacity checks, and queued-job insert in one transaction;
- database constraints and indexes as a second line of defense, not as a replacement for transaction logic.

**Implemented in the branch:** `video_render_jobs` now includes `needs_reconciliation` as an active state, and `transition_video_render_job(...)` provides a row-locked, allowlisted, idempotent state transition path restricted to `service_role`. Moving to a terminal state (`saved`, `failed`, `cancelled`, or `expired`) removes the job from active-job counts; ambiguous provider outcomes remain active while in `needs_reconciliation`.

**Known remaining gaps:** there is no separate quota ledger, attempt counter, worker lease/heartbeat, or automated reconciliation worker. The live endpoint is not wired, and provider submission remains disabled. SQL source tests have been added, but actual PostgreSQL integration and concurrency tests are still required.

The exact table and RPC shape must be reviewed against the live PostgreSQL version and the deployed Supabase role/default-privilege behavior. The existing video migration uses column-specific `ON DELETE SET NULL` syntax, so confirm the remote PostgreSQL version before any migration is applied.

## Test matrix required before a live endpoint

- Same user + same idempotency key submitted twice creates one job and one reservation.
- Same user + different keys at the per-user limit: only allowed reservations succeed.
- Two simultaneous requests at the final available global slot: exactly one succeeds.
- Different users cannot see or mutate each other's jobs/reservations.
- Client cannot choose user ID, provider, model, status, quota, cost, output path, or provider task ID.
- Invalid/missing policy fails closed; it never becomes unlimited.
- Ownership mismatch (including scene from another project owned by the same member) is rejected.
- Provider failure before submission releases exactly once.
- Ambiguous timeout after submission is reconciled without duplicate provider submission.
- Repeated webhook/poll/terminal transition does not double-release capacity.
- Expired worker lease can be recovered without incorrectly freeing a still-running provider task.
- No test contacts a real provider or uses live credentials; provider calls remain mocked.

## Safe next sequence

1. Keep PR #94 draft and the Generate Video action disabled.
2. Agree the video quota/concurrency policy only after checking the exact zero-cost provider entitlement and operating limits.
3. Verify remote PostgreSQL version and the server-only privilege setup; do not apply a migration during review.
4. Add real PostgreSQL integration/concurrency tests for the reservation migration using a disposable local database; current source-pattern tests alone do not prove runtime locking behavior.
5. Implement and test idempotent state-transition/release and recovery operations before wiring a live endpoint.
6. Wire a dormant authenticated endpoint only after the database contract and server credential boundary are reviewed.
7. Do not make a live BigModel request until the owner verifies zero-cost eligibility and separately approves sending the selected scene prompt to that provider.

**No live Supabase database, Cloudflare setting, secret, provider account, provider API, billing setting, production deployment, or PR merge was changed by this review.**
