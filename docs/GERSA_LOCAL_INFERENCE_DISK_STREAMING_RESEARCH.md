# GERSA Local Inference Research Reference — Disk-Streamed MoE (Kimi K3 in C)

> **Status: Research reference only — not implemented, not a supported GERSA runtime, and not an installation recommendation.**
> Added after reviewing FareedKhan-dev/kimi-k3-in-c. This document records transferable engineering ideas, not an endorsement of every upstream performance claim.

## 1. Purpose

Study how a very large Mixture-of-Experts (MoE) model can perform CPU inference when most model weights remain on storage rather than being resident in RAM. The objective for GERSA is to learn resource-management techniques that may help future local inference on diverse user hardware.

Upstream project: https://github.com/FareedKhan-dev/kimi-k3-in-c  
Model reference: https://huggingface.co/moonshotai/Kimi-K3

## 2. What the project demonstrates

The upstream implementation is a C99 CPU inference engine for Kimi K3. Its documented design includes:

- A very large, approximately 2.78-trillion-parameter MoE checkpoint.
- Sparse expert routing: only a subset of routed experts is selected per layer and token.
- A packed dense trunk that can be read by layer offset.
- Disk-streamed trunk layers using a bounded ring buffer and asynchronous prefetch.
- A bounded LRU cache for routed experts.
- Memory presets that trade resident cache capacity against storage reads.
- AVX2/FMA on x86-64 or NEON on ARM64, with OpenMP; no GPU is required by this engine.

The key lesson is **capacity and performance are different**. Streaming can reduce the amount of model data that must remain resident in RAM, but it cannot remove the storage-capacity requirement or the cost of moving weights from storage.

## 3. Claims that must be stated carefully

The upstream README describes a 1.56 TB checkpoint and roughly 1.7 TB free-storage requirement including the packed trunk. It documents an 8 GB-class low-memory preset and reports a slow per-token rate.

Do not repeat a single token latency as a universal benchmark. The README and performance report contain different reported measurements/configurations; performance depends on CPU, memory budget, storage device, cache allocation, prompt, generation mode, and test conditions. A published 8 GB memory-cap run is not proof that an ordinary PC with 8 GB installed RAM can run it comfortably.

The upstream project also documents weightless tests separately from checkpoint-dependent tests. Passing the small-fixture test suite does not independently prove full-checkpoint inference.

## 4. Transferable techniques for GERSA

These are candidates for research and later engineering, not approved implementation details:

1. **Memory-aware loading**
   - Define explicit memory budgets before model load.
   - Keep essential runtime state resident while streaming eligible weight groups.
   - Account for operating-system memory, allocator overhead, KV/recurrent state, and other applications.
   - Never equate installed RAM with available RAM.

2. **Bounded streaming and prefetch**
   - Use bounded ring buffers with explicit slot ownership.
   - Prevent a reader from overwriting a buffer while compute is still using it.
   - Measure bytes read per layer/pass, not only aggregate throughput.
   - Treat short reads and corrupt offsets as hard errors.

3. **Expert cache policy**
   - Use a bounded cache with observable hits, misses, evictions, and bytes.
   - Tune trunk residency before increasing expert-cache size when benchmarks support that choice.
   - Avoid claiming that sparse routing means only a tiny fixed fraction of the full checkpoint is ever read over a complete generation.

4. **Hardware and storage compatibility**
   - Detect CPU instruction support (AVX2/FMA or ARM NEON), physical/available RAM, storage capacity, measured read throughput, OS, and runtime compatibility.
   - Distinguish dedicated VRAM from shared system memory.
   - Estimate feasibility and expected performance separately.
   - Return UNKNOWN when evidence is missing or conflicting.

5. **Truthful runtime reporting**
   - Report model size, required free storage, memory budget, measured disk throughput, cache configuration, prompt/generation settings, and actual token latency.
   - Do not label a configuration “supported” based only on a memory-fit calculation.

## 5. Proposed place in GERSA architecture

Future research path:

`GERSA One Brain → Local Inference Adapter → Resource Manager → Model Runtime`

- **One Brain** remains the sole orchestrator and chooses whether a local model is appropriate.
- **Local Inference Adapter** exposes a stable capability contract; it does not become another orchestrator.
- **Resource Manager** supplies measured RAM/storage/CPU constraints and enforces budgets.
- **Model Runtime** owns model-specific loading, streaming, cache, and inference behavior.
- **GERSA Defense** remains the separate authorization authority for installation, filesystem access, and any privileged operations.

A future Windows Hardware Bridge may report local hardware to the web platform. A Cloudflare Worker cannot directly inspect a visitor's local PC hardware. Any local bridge must be explicitly installed, authenticated, narrowly scoped, and safe against unauthorized remote commands.

## 6. Compatibility with the currently known development PC

The currently documented development PC has a Ryzen 5 3400G, integrated Radeon Vega 11, 8 GB installed RAM with roughly 5.9 GB usable by Windows, and a SATA SSD. This is not a suitable target for downloading or running the 1.56 TB Kimi K3 checkpoint.

Do not download the checkpoint, packed trunk, or large model artifacts to that PC. The project is retained as a design/engineering reference only.

## 7. Security and licensing review gates

Before adapting or integrating any upstream code:

- Review the exact upstream commit and its Apache-2.0 code license.
- Review the Kimi K3 model license separately; do not assume the model weights share the code license.
- Review all scripts before execution; do not run arbitrary shell scripts from a research repository.
- Treat checkpoints, safetensors headers, configuration, tokenizer files, and packed trunk files as untrusted inputs.
- Size checks detect truncation but do not prove publisher authenticity or detect a substituted same-size shard. Prefer verified publisher hashes/signatures where available.
- Keep downloaded model files outside production web assets and user-upload directories.
- Enforce storage quotas, path allowlists, process limits, and explicit user approval for downloads/installations.
- Do not expose a local inference server to the network by default.

## 8. Validation gates before any implementation

A future GERSA implementation must not proceed until it has:

- A documented model/runtime capability contract.
- A measured memory and storage budget on representative hardware.
- A bounded-buffer concurrency test proving no slot is overwritten while in use.
- Corrupt/truncated-file and adversarial-header tests.
- Cache correctness and eviction tests.
- Reproducible benchmarks with hardware, storage, configuration, and workload recorded.
- Cancellation, crash recovery, and resource-exhaustion tests.
- A separate license and supply-chain review.

## 9. Current decision

**Accepted as a research reference only.** No Kimi K3 runtime, checkpoint, downloader, model weights, or external dependency is added to the GERSA application. No production code, database, secrets, Cloudflare settings, or deployment configuration is changed by this reference.

Potential future use: inform GERSA's Hardware Auto-Detection, Smart Installer, Resource Manager, and local model adapter design.
