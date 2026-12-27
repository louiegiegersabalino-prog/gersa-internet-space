# GERSA Documentary Studio — architecture and safety contract

**Status:** Phase 1 foundation. Design and pure storyboard validation only. No renderer, provider, queue, database migration, or production deployment is enabled.

## Product decision

GERSA Documentary Studio is a GERSA-native production workflow informed by the MIT-licensed `Moh4696/cinematic-skill` reference project. GERSA will not install the coding-agent skill as a runtime dependency and will not execute arbitrary `scene.py` files.

Story & Scene remains the source of story/project content. Documentary Studio owns factual-source tracking, storyboard structure, production approvals, render-job orchestration, preview review, and final output delivery.

## Runtime boundaries

- **GERSA web UI (Cloudflare Pages):** edits storyboard data, shows source/evidence metadata, collects explicit approvals, submits job requests, and displays status/results. It does not run Python, Skia, FFmpeg, or long-lived video encoding.
- **One Brain:** helps research, outline, script, storyboard, and explain; it cannot self-approve factual claims, licenses, or a final render.
- **Render Job Manager:** server-authoritative job creation, idempotency, ownership checks, policy gates, resource profile selection, cancellation, reconciliation, and status reporting.
- **Renderer worker:** a separate local-PC process first, with a future cloud worker possible behind the same job contract. It consumes validated structured data and fixed renderer primitives only.
- **Storage:** private user-owned source assets and outputs. Asset IDs are references; browser-supplied filesystem paths and arbitrary download URLs are never accepted as renderer inputs.

## Safe storyboard contract (v1)

The initial contract is versioned JSON, not executable code:

- Project metadata: title, creative brief, language, audience.
- Production target: one of four visual looks, aspect ratio, 720p target, 24/30 fps, MP4.
- Ordered scenes: duration, narration, visual description, camera shot/movement, captions, asset IDs, and factual claim IDs.
- Source register: citation metadata with HTTPS URLs for display only. The renderer must not fetch citation URLs.
- Claim register: each factual claim links to one or more source IDs. A claim remains `unreviewed` until a human checks the original source. A source link alone does not prove a claim.

The validator rejects unknown fields, malformed IDs, unsafe asset references, invalid source URLs, missing claim sources, invalid durations, and oversized projects. It does not silently repair untrusted input.

## Approval and evidence gates

Approvals are server-owned job events, not client-editable storyboard booleans:

1. Research and factual-claim review.
2. Script approval.
3. Asset rights/license review.
4. Storyboard and visual-look approval.
5. 30-second preview approval.
6. Full render authorization.

AI-generated visuals must be labeled as illustrative/reconstructed when they are not original historical evidence. Keep source citations and asset credits in the output package.

## Render job contract (planned)

A server-created job should bind:
- `job_id`, authenticated `user_id`, `project_id`, and idempotency key;
- canonical storyboard hash (`spec_hash`);
- renderer, Skia, FFmpeg, font-bundle, and asset-manifest versions/hashes;
- approved gate-event IDs and selected resource profile;
- state, progress, timestamps, failure stage/type, cancellation and reconciliation metadata;
- output object IDs, SRT, credits, and final manifest after validation.

The browser cannot choose owner IDs, provider task IDs, worker leases, approval status, output paths, or authoritative job state.

Suggested lifecycle: `queued → preflight → rendering → encoding → validating → saved`. Terminal outcomes include `failed` and `cancelled`. Use `unknown/reconciling` when an operation may have side effects but its outcome cannot yet be confirmed; do not falsely mark it failed or release capacity early.

## Renderer security

- Interpret a strict JSON schema using fixed drawing/animation primitives. Do not generate and execute arbitrary Python.
- Run the renderer as a separate restricted process with an isolated working directory, no network by default, bounded CPU/RAM/disk/time, and explicit cancellation.
- Resolve assets by authenticated storage IDs; verify owner, MIME type, byte size, dimensions, and content hash.
- Do not expose arbitrary shell commands, custom TTS commands, local paths, or untrusted subprocess arguments.
- Citation URLs are metadata only. If a future asset fetcher is added, use a narrow host allowlist, block private/link-local IP ranges, validate redirects and content type, and enforce download limits.
- Bundle and pin fonts and dependencies. Record FFmpeg/Skia versions and encoder settings. A matching storyboard hash alone does not guarantee byte-identical MP4 output.

## Resource profile for the first local proof-of-concept

The first benchmark target is 30 seconds, 720p, 24 fps, one worker, with a small fixed image set. This is a conservative test profile, not a measured performance guarantee.

The current Windows PC has 8 GB installed RAM but about 5.9 GB usable according to the prior system audit, with integrated graphics reserving memory. Preflight must use currently available memory rather than installed/total RAM. Start with one worker; only increase after measured peak RAM, disk, and elapsed-time results. Use FFmpeg pipes for frame delivery where practical, but still budget for encoded segments, temporary files, audio, and final output.

No estimate such as “8–15 minutes” is a promise until benchmarked on the actual PC.

## Delivery phases

- **Phase 1 (this branch):** versioned storyboard contract, strict validation, canonical serialization, tests, and architecture documentation.
- **Phase 2:** renderer capability audit and a standalone 30-second local proof-of-concept; no GERSA UI or provider integration yet.
- **Phase 3:** resource preflight, worker isolation, output validation, SRT/credits/manifest, and job lifecycle.
- **Phase 4:** authenticated Render Job Manager API and storage integration, only after a separate RLS/quota review.
- **Phase 5:** Story & Scene handoff, Documentary Studio UI, approval gates, preview, and export.
- **Phase 6:** feature-branch CI, security review, authenticated preview acceptance, then a separate merge decision.

## Explicit non-goals

This phase does not install the upstream skill, vendor its entire scripts folder, add a Python execution endpoint, add a video provider, call a paid API, create a new Supabase migration, change RLS, create secrets, or deploy production.
