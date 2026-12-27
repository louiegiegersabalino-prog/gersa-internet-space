# GERSA Temporary Cloud Compute Specification

**Document status:** Architecture specification / not implemented  
**Version:** 1.0  
**Scope:** Temporary, user-authorized remote compute providers, beginning with Google Colab as an experimental provider  
**Parent architecture:** `docs/GERSA_COMPLETE_MASTER_BLUEPRINT.md`, Part 10 — Future Computing Infrastructure

> **Ground-truth rule:** This document defines a target architecture. It does not claim that a Colab adapter, MCP integration, quota reader, remote execution service, or GPU workflow is implemented. Provider availability, GPU model, VRAM, quota, pricing, and runtime limits must be read from current provider/session evidence; never hard-code promotional claims as guarantees.

## 1. Purpose and boundaries

GERSA may use temporary remote compute when a task exceeds the user's available local resources. The feature is optional and must not make a paid subscription, a specific GPU, or an external account a prerequisite for core GERSA functionality.

One Brain remains the sole task orchestrator. Compute providers are execution resources behind provider-neutral contracts. A provider adapter may report capabilities and execute an explicitly approved job; it may not independently reinterpret user intent, expand scope, approve spending, or access unrelated GERSA systems.

This specification covers temporary interactive notebook/runtime services such as Google Colab. It does not treat them as production hosting, always-on inference endpoints, durable storage, or a substitute for managed GPU infrastructure.

## 2. Compute placement model

The Compute Job Router may consider three provider classes:

1. **Local compute:** CPU, integrated/discrete GPU, NPU, local model runtimes, and browser acceleration.
2. **Temporary cloud compute:** short-lived notebook or interactive GPU sessions, initially Google Colab as an experimental provider.
3. **Managed cloud compute:** explicitly provisioned serverless GPU workers or dedicated inference services, governed by separate cost and deployment controls.

The router evaluates task requirements, measured local resources, provider capability evidence, availability, expected cost/quota, data sensitivity, latency, and user policy. It must not select a provider solely because it advertises a larger VRAM figure.

## 3. Component responsibilities

| Component | Responsibility | Prohibited authority |
|---|---|---|
| One Brain | Understand task, plan work, request compute placement | Cannot approve paid use or bypass Defense |
| Compute Job Router | Compare eligible providers and select a candidate | Cannot invent provider capacity or spend quota |
| Compatibility Analyzer | Compare model/workflow requirements with observed runtime capabilities | Cannot infer unknown VRAM or unsupported backends |
| Quota & Cost Guard | Read available quota/cost evidence and enforce user caps | Cannot purchase, upgrade, or incur charges |
| GERSA Defense | Enforce policy, identity, authorization, and risk decisions | Does not execute workloads |
| Provider Adapter | Translate approved job contracts to provider-specific operations | Cannot expand approved commands, files, or permissions |
| Job Monitor | Track session and job state; request reconciliation | Cannot report cancellation without provider evidence |
| Result Verifier | Validate returned artifacts and metadata | Cannot claim output correctness beyond performed checks |

## 4. Provider-neutral contracts

The implementation must define versioned schemas before adding provider-specific code. The detailed normative schemas, lifecycle, approval binding, adapter interface, failure semantics, and acceptance tests are defined in [`GERSA_COMPUTE_JOB_CONTRACTS_V1.md`](./GERSA_COMPUTE_JOB_CONTRACTS_V1.md).

### 4.1 Provider capability report

Required fields:

- `provider_id`, `provider_type`, `adapter_version`, `observed_at`
- `availability_state`: AVAILABLE, UNAVAILABLE, DEGRADED, UNKNOWN
- `session_state`: NOT_CONNECTED, CONNECTING, READY, EXPIRED, DISCONNECTED, UNKNOWN
- `accelerator_vendor`, `accelerator_model`, `accelerator_count`
- `dedicated_vram_bytes` and `system_memory_bytes`, each nullable when not measured
- `runtime_name`, `runtime_version`, `driver_version`, `supported_backends`
- `quota_remaining`, `quota_unit`, `quota_observed_at`, all nullable unless provider evidence exposes them
- `estimated_cost`, `currency`, `estimate_basis`, nullable unless reliably available
- `evidence_sources[]`, `warnings[]`

Unknown values must remain null/UNKNOWN. Shared system memory must not be represented as dedicated VRAM. A user-selected runtime label is not proof of the accelerator actually assigned.

### 4.2 Compute job request

A job request must bind:

- unique `job_id` and idempotency key;
- authenticated user and tenant/workspace scope;
- task type and declared purpose;
- exact workflow or approved workload identifier and version/hash;
- model identifier, revision, quantization and license metadata where applicable;
- input artifact IDs, content hashes, classifications and retention policy;
- expected accelerator/runtime requirements and resource ceilings;
- output destinations and maximum output size;
- timeout, cancellation policy and retry policy;
- maximum user-approved quota/cost ceiling, including currency/unit;
- approval reference and policy version.

No free-form shell command, arbitrary notebook source, or arbitrary custom-node installation is accepted as a normal job payload.

### 4.3 Job result

Return the job ID, provider/session identifiers (non-secret), final state, start/end timestamps, observed runtime/accelerator, usage evidence, output artifact IDs and hashes, verification results, warnings, and recovery status. Never return provider credentials, notebook tokens, cookies, or environment secrets.

## 5. Compatibility and resource decision

Before offering remote execution, the Compatibility Analyzer must check:

- model/workflow runtime and backend compatibility;
- actual accelerator and dedicated memory observed in the session;
- model weights, quantization, context/KV cache, activation and temporary workspace needs;
- host RAM, disk, download size, startup overhead and expected runtime;
- custom-node or package dependencies and their trust status;
- input/output data size and transfer constraints.

Classify results as COMPATIBLE, LIMITED, UNSUPPORTED, or UNKNOWN. Resource fit may be FITS, FITS_WITH_OFFLOAD, RESOURCE_WARNING, RESOURCE_BLOCKED, or UNKNOWN. Unknown is not compatible by default.

For a model such as gpt-oss-120b, the published checkpoint/quantization size is not the complete runtime memory requirement. Compatibility must be measured with the exact inference stack, context length, cache configuration, and workload. A 96-GB accelerator claim is not sufficient proof by itself.

## 6. Google Colab provider profile (experimental)

Google Colab may be registered as a temporary provider through a separately validated adapter. The adapter must discover the actual runtime assignment after connection. It must not assume that selecting a G4 runtime means a full 96-GB RTX PRO 6000 has been assigned.

The profile must treat the following as dynamic, evidence-backed fields:

- actual GPU model, count, dedicated VRAM and driver;
- runtime type and software versions;
- session readiness, disconnection and expiration;
- compute-unit balance or other quota data, when the provider exposes it reliably;
- current availability, usage limits and any additional charges.

Google Colab/MCP integration is not yet a GERSA-native capability. A documented external MCP project does not by itself establish that a Cloudflare Worker can host an MCP stdio client, control a user's browser, or securely access a notebook. Any first integration must choose and threat-model an explicit topology, such as a user-operated local companion or a manually initiated notebook workflow. A Cloudflare Pages Function must not be assumed to control a local browser or local MCP process.

Colab is for user-initiated interactive/experimental jobs. It is not an always-on GERSA backend, public web host, persistent inference server, or 24/7 production worker. The adapter must stop dispatching when the session is unavailable, expired, policy-restricted, or outside the approved quota/cost envelope.

## 7. Approval and cost controls

Default policy is no remote execution and no paid usage until the user explicitly approves the exact job.

Approval must bind:

- job ID and immutable request hash;
- provider and selected runtime class (not an unverified GPU guarantee);
- workload/workflow and model hashes;
- exact input artifacts and output destination;
- requested permissions, network scope and data classification;
- quota/cost ceiling and billing unit;
- timeout, retention and expiry;
- approver identity, policy version, nonce and approval timestamp.

Any material change invalidates approval and requires a new approval. No automatic plan upgrade, subscription purchase, top-up, paid fallback, or charge beyond the approved ceiling. If reliable quota/cost evidence is unavailable, mark it UNKNOWN and require the user to verify the provider's current account terms before proceeding.

## 8. Security and data isolation

- Use least-privilege provider credentials and user-controlled authorization; never request or store a Google password.
- Keep OAuth tokens, cookies, notebook secrets and provider credentials out of prompts, logs, source control and returned artifacts.
- Do not expose production Supabase service-role keys, Cloudflare secrets, admin tokens, or unrestricted database credentials to a notebook.
- Use synthetic, minimized, or explicitly approved input data. Private files require explicit per-job authorization and documented retention/deletion behavior.
- Restrict input/output artifacts to an approved job-scoped staging area with size/type/hash checks.
- Use an allowlist of reviewed notebooks, workflows, packages and custom nodes. Untrusted notebooks and custom nodes are arbitrary-code risks and must not be installed or executed automatically.
- No arbitrary AI-generated shell commands, unrestricted network access, privilege escalation, or cross-tenant data access.
- Authenticate and authorize every local companion/provider callback; validate origin/host, session binding, replay protection and request signatures where applicable.
- Treat provider output, logs, filenames and notebook content as untrusted data; sanitize before rendering or further processing.
- Define session revocation and credential cleanup. Disconnecting the UI is not proof that remote work stopped.

## 9. Job lifecycle and failure semantics

Suggested lifecycle:

`CREATED → VALIDATING → WAITING_FOR_APPROVAL → APPROVED → SESSION_STARTING → READY → SUBMITTED → RUNNING → VERIFYING → COMPLETED`

Alternative terminal/recovery states include REJECTED, FAILED, CANCELLED, UNKNOWN, and RECOVERY_REQUIRED. State transitions must be explicit and persisted.

Rules:

- Request rejection is distinct from execution failure.
- A job is CANCELLED only after the provider confirms it stopped, or independent reconciliation proves it cannot continue.
- A lost browser/MCP connection does not prove remote execution stopped.
- If submission may have succeeded but acknowledgement was lost, use UNKNOWN and reconcile before retrying.
- Retries for the same logical operation retain the idempotency identity and immutable payload binding. Do not blindly resubmit expensive or non-idempotent generation.
- Record side effects and provider job identifiers before declaring failure.
- Session expiration, quota exhaustion, rate limiting, provider outage, user cancellation, validation failure and output verification failure must have distinct error codes/classes and recovery actions.

## 10. Result verification and artifact handling

Before accepting output:

1. Confirm the provider job/session association and completion evidence.
2. Validate expected output count, type, size and content hash.
3. Scan or quarantine untrusted files according to GERSA's upload policy.
4. Verify model/workflow metadata and any required license/provenance fields.
5. Store only to the user-approved destination using scoped upload authorization.
6. Record verification outcome and warnings; do not overstate semantic quality or correctness.

A successful remote process exit is not, by itself, proof that the requested artifact is valid.

## 11. Observability, privacy and retention

Maintain a durable job ledger with state transitions, approval reference, request hash, provider evidence, timestamps, quota/cost evidence, output hashes and recovery decisions. Logs must exclude secrets and unnecessary private content.

Define configurable retention for job metadata and artifacts. Users must be able to understand what was transferred, where it was processed, what was returned, and what remains in the provider session. Do not claim remote deletion unless the provider confirms it.

## 12. Acceptance tests

At minimum, test:

- requested premium GPU unavailable and a different GPU assigned;
- no accelerator assigned;
- reported VRAM missing, conflicting, or shared-memory-only;
- model/workflow exceeds actual memory or backend compatibility;
- quota exhausted, quota data unavailable, or provider cost terms changed;
- expired session before submission and during execution;
- connection lost before/after submission acknowledgement;
- duplicate submission and retry after UNKNOWN;
- cancellation requested but provider continues;
- malicious notebook, package, archive, workflow or custom node;
- private input denied without explicit approval;
- approval expired or payload/provider/output destination changed;
- output corrupt, oversized, unexpected type or hash mismatch;
- provider outage, rate limit and partial artifact upload;
- no production secret or cross-tenant access from the notebook;
- local companion unavailable or unauthenticated callback received.

## 13. Implementation gates

1. **Contract and threat-model review:** schemas, trust boundaries, data flow and provider terms documented.
2. **Read-only provider discovery prototype:** report session/runtime evidence without launching paid work.
3. **User-operated manual workflow:** validate a notebook job with synthetic data and explicit user action.
4. **Restricted adapter prototype:** only approved workflows, job-scoped artifacts and bounded permissions.
5. **Reliability and security tests:** lifecycle, cancellation, reconciliation, duplicate prevention and hostile-input tests.
6. **Release review:** no unresolved critical/high security findings; acceptance tests pass; cost/privacy disclosures and recovery behavior are verified.

No phase authorizes automatic subscription purchase, billing changes, production deployment, or unrestricted notebook execution.

## 14. Current implementation status

**Designed only / not implemented.** No Colab account was connected, no subscription was purchased, no GPU session was started, no MCP integration was installed, and no production code or runtime configuration was changed by this specification.
