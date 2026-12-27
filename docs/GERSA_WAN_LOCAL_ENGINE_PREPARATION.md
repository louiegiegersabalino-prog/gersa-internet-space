# GERSA Video Studio — Wan Local / Remote Engine Preparation

**Status:** Research and integration preparation only. No Wan model weights, GPU host, provider account, API key, paid compute, or video-generation endpoint is installed or enabled by this document.

## Decision

Wan is an open-source, self-hosted video-generation candidate for a future GERSA engine. It is not a free hosted API. GERSA may use it without a per-video provider API fee only when the model runs on hardware controlled by the operator; the hardware, electricity, storage, networking, and maintenance still have costs.

The initial model to evaluate is **Wan2.2-TI2V-5B** because the official Wan repository documents both text-to-video and image-to-video at 720p / 24 FPS. The official single-GPU instructions specify at least **24 GB GPU VRAM** (for example, an RTX 4090) with model offloading and CPU text-encoder options. The 14B variants have substantially higher requirements and are not the starting target.

References:
- Official code and inference requirements: https://github.com/Wan-Video/Wan2.2
- Official TI2V-5B model card and Apache-2.0 license: https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B
- ModelScope model listing and published model artifact size: https://www.modelscope.cn/models/Wan-AI/Wan2.2-TI2V-5B/summary

## Hardware and cost gate

- Do not assume the user's Windows development computer can run Wan. Ollama working on a computer does not prove that the computer has a compatible video-generation GPU.
- Before any installation, run a read-only hardware preflight that reports OS, CPU, system RAM, GPU name, dedicated VRAM, driver/runtime availability, and free disk space.
- The documented Wan2.2-TI2V-5B single-GPU path requires at least 24 GB VRAM. If that requirement is not met, mark the engine **Not compatible on this device** and do not download the model weights.
- Do not silently switch to a paid cloud GPU, hosted inference API, trial that requires payment details, or any service with unclear cost.
- A remote GPU worker is a separate future deployment. It must not be provisioned until the owner explicitly approves the host, its cost, location, security model, and operating budget.
- Keep the current GERSA Generate Video action disabled until an actual compatible engine has passed an owner-approved zero-cost test.

## Target architecture

1. **GERSA Video Studio (browser):** submits an authenticated project/scene job to a same-origin GERSA API. It never receives GPU credentials or provider secrets.
2. **GERSA Pages Function / API:** verifies the Supabase session, checks project ownership, validates the selected engine and supported settings, applies per-user/global queue limits, and creates an idempotent job.
3. **Private job queue:** stores only the job ID, owner ID, project/scene IDs, status, safe error code, timestamps, and validated non-secret settings. Do not store raw private media, API keys, bearer tokens, or signed URLs in job metadata.
4. **Wan worker (future):** a separately operated GPU service runs the pinned, reviewed Wan release and model. It accepts jobs only from authenticated GERSA server infrastructure, not directly from arbitrary browsers or the public internet.
5. **Private output delivery:** the worker returns a validated result to GERSA server infrastructure. GERSA verifies the media container, MIME type, duration, and size, then stores it in the existing private per-user storage path. Only then may the job become `saved`.
6. **GERSA Video Studio:** displays truthful queued/processing/validating/saved/failed states and provides preview/download only for validated private outputs.

## Required worker/API safeguards

- Pin an exact Wan repository commit, model revision, dependency lock, and license notice before deployment; do not track a floating `main` branch in production.
- Keep the worker endpoint private or protected by short-lived, audience-bound service credentials. Never place a worker secret in browser code.
- Validate job ownership and every referenced asset server-side. A client-supplied user ID or storage path is not authorization.
- Start with text-to-video only. Image-to-video and reference uploads require a separate privacy review and explicit user consent before any media leaves GERSA.
- Enforce request size, prompt length, duration, resolution, concurrency, timeout, disk, and per-user limits.
- Use idempotency keys and bounded retries. Do not duplicate GPU jobs after a timeout unless the prior job state is known.
- Treat model output as untrusted media: validate file type/container and resource limits before storage or playback.
- Keep the GERSA Storage bucket private and preserve existing owner-only policies.
- Record engine/model version and provenance; do not describe Wan-generated output as a GERSA-native model.
- Provide a clean shutdown and job cancellation policy. Never expose the GPU worker's local filesystem or management port to members.

## Implementation stages

### Stage A — preparation (this document)
- Record the official model, license, hardware threshold, and no-cost policy.
- Define the future worker boundary and job lifecycle.
- Do not install weights, provision infrastructure, or enable generation.

### Stage B — compatibility and contract tests
- Add a read-only hardware preflight utility and tests using mocked hardware reports.
- Define a provider-neutral video-engine contract for capability discovery, job submission, status polling, cancellation, and result metadata.
- Add mock-only tests for authentication, ownership, idempotency, queue limits, and invalid outputs.
- Keep the Wan adapter unconfigured and the feature disabled.

### Stage C — owner-approved local or remote worker
- Proceed only after compatible hardware is available or the owner explicitly approves a remote GPU host and its full cost.
- Install a pinned model release in an isolated worker environment.
- Run one local synthetic test with no private GERSA assets.
- Confirm the test incurs no third-party API charge and document actual hardware usage and generation time.

### Stage D — GERSA integration
- Add the authenticated job API and private output handoff only after Stage C passes.
- Enable one test user and one short clip first; enforce strict quotas and concurrency.
- Keep all other users and all automatic generation disabled until security, quality, privacy, and cost checks pass.

## Current limitations

- GitHub stores source code and documentation; it does not provide the GPU compute needed to generate Wan videos.
- Cloudflare Pages / ordinary Workers are not a substitute for a dedicated Wan GPU worker.
- Wan is not installed on GERSA and no live generation is available through this preparation.
- No paid service, account, API key, external upload, Supabase migration, or production setting is authorized by this document.
- Do not add Wan to the active render-job provider allowlist until its worker contract is implemented and tested.