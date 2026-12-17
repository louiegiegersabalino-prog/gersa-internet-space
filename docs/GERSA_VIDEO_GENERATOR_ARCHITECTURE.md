# GERSA-native Video Generator architecture

**Product requirement:** Members create, process, preview, and export videos inside the GERSA website. Supabase, Cloudflare, and the GERSA website are the platform foundations. Meta AI and Runway are not the primary workflow; any external comparison remains optional and must never be presented as GERSA rendering.

## Platform responsibilities

### GERSA website (React / Video Studio)
- Single in-site workspace for project brief, characters, scene/storyboard, assets, clip timeline, preview, render controls, progress, cancellation, and final export.
- Keep the member in the GERSA experience from project creation through download.
- The browser UI must show honest job states and must not claim a render succeeded until the resulting media has been validated and stored.

### Supabase
- Authentication and per-user authorization.
- Private media bucket `gersa-personal-storage`; existing migration defines a 50 MiB file limit, allowed image/document/MP4/WEBM MIME types, and per-user folder policies.
- Database records for projects, scenes, asset references, render jobs, job events, output metadata, and ownership.
- Realtime may publish job-state changes after authorization is verified.
- Never make the existing private storage bucket public or weaken its owner policies.

### Cloudflare
- Pages Functions / Workers provide authenticated APIs, validate Supabase sessions and ownership, create and coordinate render jobs, enforce limits, and return job status.
- Existing `wrangler.jsonc` declares the Workers AI binding as `AI`; this repository declaration does not prove that the deployed account has the binding enabled or that a video model is available.
- Use Cloudflare for delivery, security, caching, and suitable asynchronous orchestration. Do not run long video encoding as one long-lived request in a normal Worker.
- Cloudflare Stream may help with video upload, encoding, and playback, but it is not by itself a generative text-to-video model.

## Rendering-engine gate (not yet selected)
A real renderer is still required. It must support the intended workflow: scene generation or source-media composition, clip sequencing, transitions, audio/dialogue/music, captions, encoding, and reliable final MP4/WEBM output. FFmpeg can assemble, transcode, mix, and encode media; FFmpeg alone does not create generative video scenes from a text prompt.

Before selecting or connecting an engine, verify:
1. Actual model/engine capability, output duration, resolution, frame rate, aspect ratios, audio, and licensing.
2. Where compute runs and whether it supports asynchronous jobs, retries, cancellation, progress, and long-running renders.
3. Free-tier limits, quotas, storage/egress charges, GPU costs, and expected per-video cost.
4. Whether private GERSA media can be passed securely without public URLs or unintended third-party retention.
5. How the engine will be isolated from user data and protected against abuse.

**No paid service, account upgrade, billing, or external provider integration is authorized by this document.** Do not enable one without explicit owner approval.

## Verified platform findings (December 2026)

- The current Cloudflare Workers AI model catalog lists text, image, audio, speech, and vision tasks, but no video-generation task/model. Do not treat the existing `AI` binding or FLUX image model as a native video renderer. Re-check the catalog before future implementation because it can change.
- Workers AI includes a free allocation of 10,000 Neurons per day. Usage above that requires Workers Paid and is charged; some catalog models require a paid billing method. GERSA must not enable billing or select a model that requires paid billing without explicit approval. The free allocation is a quota, not unlimited free rendering.
- Cloudflare Workflows is a suitable candidate for durable multi-step job orchestration: it persists step results and retries failed steps. It coordinates work; it does not itself provide a generative video model or GPU video-rendering engine.
- Supabase recommends TUS resumable uploads for files above 6 MB, unstable connections, and upload progress. It can improve reliability for source-video uploads, but it does not increase the project's global upload ceiling. Supabase Free projects are limited to 50 MB per file; the current bucket's 50 MiB limit is already at that ceiling. Do not promise larger source-video uploads without an approved storage/plan change.

Official references:
- Cloudflare Workers AI model catalog: https://developers.cloudflare.com/workers-ai/models/
- Cloudflare Workers AI pricing and free allocation: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare Workflows / async processing: https://developers.cloudflare.com/workflows/
- Supabase resumable uploads: https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Supabase file size limits: https://supabase.com/docs/guides/storage/uploads/file-limits

## Required job lifecycle
- Authenticated request -> validate project and asset ownership -> check quota/budget -> create idempotent job -> enqueue asynchronous render -> persist progress/events -> allow cancel/retry where safe -> validate output type, dimensions, duration, audio/video sync and file integrity -> save output privately -> mark complete only after validation -> provide authorized preview/download.
- Enforce per-user concurrency, duration, file-size, and resource limits.
- Keep secrets server-side; never expose provider credentials in browser code.
- Log job IDs, safe status/error codes, resource usage and cleanup actions without logging prompts, private media contents, tokens, or secrets unnecessarily.
- Clean up abandoned temporary assets and failed partial outputs under a documented retention policy.

## Current verified repository state
- `wrangler.jsonc` declares `ai.binding = "AI"`.
- Existing image-generation code calls `env.AI.run` for image generation only; this is not proof of video-generation support.
- Existing My Files code uses the private `gersa-personal-storage` bucket and caps uploads at 50 MiB. Its current file UI supports images, documents, MP4, and WEBM.
- Current Video Studio PR adds project brief, a storyboard (up to 40 scenes), browser-local draft storage, plan preview/copy/text export, and a One Brain prompt handoff.
- Current Video Studio does **not** yet have cloud-synced video projects, a media picker bound to storyboard scenes, clip timeline, video-render job API, generative video engine, audio assembly, or final rendered video export.
- Repository configuration alone cannot verify the live Cloudflare account's bindings or Supabase project's deployed bucket/policies. Those need a read-only dashboard/account check before implementation.

## Safe implementation sequence
1. Finish UI/mobile validation and correct any PR defects.
2. Audit the live Supabase bucket, deployed migrations/RLS, Cloudflare Pages bindings, and existing API routes without changing settings.
3. Design project/job schema and RLS in a separate reviewed migration proposal; do not apply it before approval.
4. Validate candidate rendering engines and compute placement against capability and zero-cost/low-cost constraints.
5. Build authenticated asynchronous job APIs and job-state persistence.
6. Add private asset selection, clip timeline, preview, audio/captions/transitions, render queue, cancellation/retry, and validated export.
7. Test with a non-admin member and admin separately; verify user isolation, abuse limits, mobile behavior, failure recovery, and cost controls.

## Release boundary
This is an architecture and verification plan, not a claim that a native generator is already working. Keep all changes in the review branch. Do not merge, deploy to production, alter Supabase policies, change Cloudflare settings, or activate paid services without explicit approval.
