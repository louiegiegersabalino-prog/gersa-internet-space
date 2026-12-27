# GERSA Compute Job Contracts V1

**Document status:** Architecture contract / draft for review / not implemented  
**Version:** 1.0.0  
**Parent:** `docs/GERSA_TEMPORARY_CLOUD_COMPUTE_SPEC.md`  
**Scope:** Provider-neutral contracts for local, temporary-cloud, and managed-cloud compute jobs.

> **Implementation truth:** This document defines schemas and behavioral requirements only. It does not mean a job ledger, queue, adapter, Colab integration, approval flow, or remote execution path exists in production.

## 1. Design invariants

1. One Brain is the only task orchestrator. Providers and adapters are execution components.
2. GERSA Defense is the independent authorization authority. The planner, adapter, and provider cannot approve their own work.
3. A job is immutable after approval. Any material change creates a new request or invalidates the approval.
4. Unknown evidence remains UNKNOWN/null. Unknown capacity, cost, quota, identity, or completion is never treated as a positive assertion.
5. No paid work, subscription change, top-up, or billable fallback without explicit approval bound to the exact job and ceiling.
6. No arbitrary shell, notebook source, workflow, package, or custom-node execution through the ordinary job contract.
7. Durable state must be committed before an external side effect is initiated.
8. A timeout or lost connection does not prove that a provider did not execute the job.
9. Cancellation is a request until independently confirmed.
10. Provider output is untrusted until validated and stored in an authorized destination.

## 2. Contract versioning and identifiers

- Every persisted contract carries `contractVersion`.
- Use UUIDs for `jobId`, `attemptId`, `approvalId`, `artifactId`, and `sessionId` where applicable.
- `idempotencyKey` identifies one logical job submission within a defined owner/provider scope. It is not a substitute for authorization.
- `requestHash` is a canonical cryptographic hash over all execution-relevant fields. Canonicalization rules must be fixed and tested; do not hash arbitrary object serialization.
- `workflowHash`, `modelRevision`, and input artifact hashes bind exact workload content. Mutable labels alone are insufficient.
- Timestamps are UTC RFC 3339 strings. Missing observation time is null, not the current time guessed after the fact.
- Identifiers exposed to clients must not contain credentials or provider secrets.

## 3. Provider capability report

A provider adapter returns an evidence-bearing snapshot, not a guarantee.

```json
{
  "contractVersion": "1.0.0",
  "providerId": "google-colab",
  "providerType": "temporary_cloud",
  "adapterVersion": null,
  "observedAt": null,
  "availabilityState": "UNKNOWN",
  "session": {
    "sessionId": null,
    "state": "NOT_CONNECTED",
    "observedAt": null
  },
  "accelerator": {
    "vendor": null,
    "model": null,
    "count": null,
    "dedicatedVramBytes": null,
    "systemMemoryBytes": null,
    "evidenceState": "UNKNOWN"
  },
  "runtime": {
    "name": null,
    "version": null,
    "driverVersion": null,
    "backends": []
  },
  "quota": {
    "remaining": null,
    "unit": null,
    "observedAt": null,
    "evidenceState": "UNKNOWN"
  },
  "cost": {
    "estimate": null,
    "currency": null,
    "basis": null,
    "evidenceState": "UNKNOWN"
  },
  "evidence": [],
  "warnings": []
}
```

Allowed states:
- `availabilityState`: `AVAILABLE | UNAVAILABLE | DEGRADED | UNKNOWN`
- `session.state`: `NOT_CONNECTED | CONNECTING | READY | BUSY | EXPIRED | DISCONNECTED | UNKNOWN`
- `evidenceState`: `OBSERVED | PROVIDER_REPORTED | USER_REPORTED | CONFLICTING | UNKNOWN`

Rules:
- Dedicated VRAM and system/shared memory are separate fields.
- A requested accelerator is not evidence of an assigned accelerator.
- Conflicting observations produce `CONFLICTING` and require reconciliation.
- Quota/cost fields remain null if the provider does not expose reliable current evidence.
- Capability snapshots expire according to a provider-specific freshness policy. Stale data must be marked stale, not silently reused as current.

## 4. Compute job request

The request is validated and normalized before planning or approval.

```json
{
  "contractVersion": "1.0.0",
  "jobId": "uuid",
  "idempotencyKey": "opaque-unique-value",
  "ownerId": "authenticated-user-id",
  "workspaceId": "authorized-workspace-id",
  "taskType": "image_generation",
  "purpose": "User-requested image generation",
  "providerConstraint": {
    "mode": "PREFER",
    "providerIds": ["google-colab"]
  },
  "workload": {
    "workflowId": "approved-workflow-id",
    "workflowVersion": "1",
    "workflowHash": "sha256:...",
    "modelId": "approved-model-id",
    "modelRevision": null,
    "licenseReference": null
  },
  "inputs": [],
  "outputs": [],
  "requirements": {
    "acceleratorVendor": null,
    "acceleratorModel": null,
    "minimumDedicatedVramBytes": null,
    "minimumSystemMemoryBytes": null,
    "requiredBackends": [],
    "requiredRuntime": null
  },
  "limits": {
    "maxRuntimeSeconds": 900,
    "maxOutputBytes": 104857600,
    "maxInputBytes": 104857600,
    "maxAttempts": 1
  },
  "spendCeiling": {
    "maxAmount": 0,
    "currency": null,
    "quotaUnits": null
  },
  "dataClassification": "PUBLIC",
  "retentionPolicyId": "approved-retention-policy",
  "approvalId": null,
  "requestHash": null,
  "createdAt": null
}
```

### 4.1 Validation rules

- `ownerId` comes from verified server-side identity, never a trusted client assertion.
- `workspaceId` must be checked against the authenticated owner and tenant boundary.
- `providerConstraint.mode` is one of `PREFER | REQUIRE | ANY_APPROVED`. A required provider must not be silently substituted.
- `taskType` and workflow IDs must belong to a server-maintained allowlist.
- Inputs reference authorized artifact records; clients cannot supply arbitrary filesystem paths or cloud credentials.
- Outputs must name a user-authorized destination and bounded size/type policy.
- Limits must be finite, positive, and within server policy. Client limits may be tightened by policy, never widened beyond it.
- `maxAttempts` defaults to one for non-idempotent workloads. Raising it requires a documented safe-retry property.
- Zero or absent spend ceiling means no paid execution. It must not be interpreted as unlimited.
- A request with private/restricted data cannot be sent to a provider until its transfer and retention policy is explicitly authorized.
- The server computes `requestHash` after canonical validation; clients cannot choose the authoritative hash.

## 5. Artifact reference contract

Inputs and outputs are references to controlled artifacts, not raw paths.

```json
{
  "artifactId": "uuid",
  "role": "input",
  "mediaType": "image/png",
  "sizeBytes": 12345,
  "sha256": "hex-digest",
  "classification": "USER_PRIVATE",
  "storageScope": "job-staging",
  "retentionPolicyId": "short-lived-job-artifacts",
  "createdAt": null
}
```

Rules:
- Validate content hash, size, media type, and ownership before transfer and after return.
- Do not trust filename extensions or provider-supplied MIME types alone.
- Use per-job staging and narrowly scoped transfer credentials.
- Reject path traversal, symlink/reparse-point escapes, archive bombs, unexpected file counts, and files outside the approved output manifest.
- Never expose service-role keys, database admin credentials, production secrets, or broad storage tokens to the provider runtime.
- Remote deletion may be reported only with provider confirmation; otherwise report deletion status as UNKNOWN.

## 6. Approval binding

Approval is a server-verifiable record issued by GERSA Defense, not a client boolean.

```json
{
  "approvalId": "uuid",
  "jobId": "uuid",
  "requestHash": "sha256:...",
  "ownerId": "authenticated-user-id",
  "providerId": "google-colab",
  "workflowHash": "sha256:...",
  "modelRevision": null,
  "inputArtifactHashes": [],
  "outputDestination": "authorized-destination-id",
  "permissionSet": [],
  "dataClassification": "PUBLIC",
  "spendCeiling": {
    "maxAmount": 0,
    "currency": null,
    "quotaUnits": null
  },
  "policyVersion": "defense-policy-version",
  "approverId": "verified-approver-id",
  "nonce": "single-use-random-value",
  "issuedAt": null,
  "expiresAt": null,
  "consumedAt": null,
  "status": "PENDING"
}
```

Approval states: `PENDING | APPROVED | REJECTED | EXPIRED | REVOKED | CONSUMED | INVALIDATED`.

Rules:
- Approval binds the complete canonical request hash and exact provider/workload/artifact/destination/permission/spend scope.
- Approval is single-use unless an explicitly reviewed policy defines a safe bounded multi-attempt operation.
- The server verifies approver authority, nonce, expiry, revocation, policy version, and current request hash at execution time.
- Any changed input, model/workflow hash, provider, destination, permission, cost ceiling, or material runtime constraint invalidates approval.
- An adapter cannot create, alter, or consume Defense approval on its own.
- No approval is inferred from conversational wording such as "go ahead" unless the approval flow presents the exact operation and records a verifiable authorization event.

## 7. Job state machine

### 7.1 States

- `CREATED`: durable job record exists; no external work started.
- `VALIDATING`: policy, artifacts, provider capability and resource fit are being checked.
- `WAITING_FOR_APPROVAL`: exact request awaits authorized approval.
- `APPROVED`: approval verified and durably bound.
- `SESSION_STARTING`: provider session start requested.
- `READY`: session capability verified and job can be submitted.
- `SUBMITTING`: submission side effect is in progress.
- `SUBMITTED`: provider acknowledgement and provider job reference durably recorded.
- `RUNNING`: provider reports execution in progress.
- `CANCEL_REQUESTED`: cancellation requested; stop not yet proven.
- `VERIFYING`: provider claims completion; outputs are being checked.
- `COMPLETED`: completion and required artifact verification passed.
- `REJECTED`: request or authorization rejected before execution.
- `FAILED`: failure established and no unresolved side effect remains.
- `CANCELLED`: provider stop or non-execution independently confirmed.
- `UNKNOWN`: side effect or final outcome cannot yet be established.
- `RECOVERY_REQUIRED`: automated reconciliation cannot safely resolve the outcome.

### 7.2 Transition constraints

- `CREATED → VALIDATING`
- `VALIDATING → WAITING_FOR_APPROVAL | REJECTED | FAILED`
- `WAITING_FOR_APPROVAL → APPROVED | REJECTED`
- `APPROVED → SESSION_STARTING | READY`
- `SESSION_STARTING → READY | FAILED | UNKNOWN`
- `READY → SUBMITTING`
- `SUBMITTING → SUBMITTED | UNKNOWN | FAILED`
- `SUBMITTED → RUNNING | VERIFYING | CANCEL_REQUESTED | UNKNOWN`
- `RUNNING → VERIFYING | CANCEL_REQUESTED | UNKNOWN | FAILED`
- `CANCEL_REQUESTED → CANCELLED | RUNNING | UNKNOWN | RECOVERY_REQUIRED`
- `VERIFYING → COMPLETED | FAILED | UNKNOWN | RECOVERY_REQUIRED`
- `UNKNOWN → SUBMITTED | RUNNING | VERIFYING | COMPLETED | FAILED | CANCELLED | RECOVERY_REQUIRED`

Every transition must be validated by a single-winner compare-and-swap or equivalent transactional guard, persisted with actor, timestamp, reason, and evidence reference. Illegal transitions are rejected and audited. Terminal states are immutable except through a separately recorded administrative correction/reconciliation event; never silently rewrite history.

### 7.3 Separate decision, operation, and error fields

Do not overload one status field. Persist separately:
- `requestDecision`: `ACCEPTED | REJECTED | NEEDS_CLARIFICATION`
- `jobState`: lifecycle state above
- `errorCode`: stable machine-readable code or null
- `errorClass`: `VALIDATION | AUTHORIZATION | PROVIDER | RESOURCE | NETWORK | TIMEOUT | CANCELLATION | ARTIFACT | INTERNAL`
- `retryable`: boolean determined by policy and evidence
- `recoveryAction`: `NONE | RETRY_STATUS_CHECK | RECONCILE | SAFE_RETRY | MANUAL_REVIEW | CLEANUP`

A failure response must not imply absence of side effects unless that has been independently established.

## 8. Attempt, idempotency and retry contract

Each provider interaction is recorded as an attempt:

```json
{
  "attemptId": "uuid",
  "jobId": "uuid",
  "attemptNumber": 1,
  "idempotencyKey": "same-logical-job-key",
  "requestHash": "sha256:...",
  "providerRequestId": null,
  "providerJobId": null,
  "stage": "SUBMISSION",
  "startedAt": null,
  "acknowledgedAt": null,
  "finishedAt": null,
  "outcome": "UNKNOWN",
  "evidenceRefs": []
}
```

- Persist the attempt and intent before the network side effect.
- Reuse the same idempotency identity only for the same immutable logical job.
- A new logical job gets a new job ID and idempotency key.
- If provider idempotency is unsupported, do not automatically retry an ambiguous submission. Query/reconcile first.
- A transport timeout after sending is `UNKNOWN`, not proof of failure.
- Retry status reads freely within rate limits; retry workload submission only when non-execution or provider idempotency is established.
- Enforce per-job and per-owner concurrency limits in the durable ledger, not only in process memory.

## 9. Cancellation and shutdown

Cancellation sequence:
1. Persist `CANCEL_REQUESTED`.
2. Send provider cancellation using the recorded provider job/session reference.
3. Poll or reconcile using provider evidence.
4. Mark `CANCELLED` only when stopped/non-execution is established.
5. If the provider cannot confirm, retain `UNKNOWN` or `RECOVERY_REQUIRED`.

Browser disconnect, Worker termination, adapter process exit, or local UI cancellation is not cancellation evidence. Shutdown must stop accepting new submissions, persist in-flight attempt state, and leave recoverable jobs for a reconciler. It must not mark unfinished jobs failed merely because the process exited.

## 10. Provider adapter interface

The adapter contract is intentionally narrow:

```ts
interface ComputeProviderAdapter {
  readonly providerId: string;
  readonly adapterVersion: string;

  discover(input: {
    ownerId: string;
    sessionRef?: string | null;
  }): Promise<ProviderCapabilityReport>;

  validateJob(input: {
    job: ValidatedComputeJob;
    capability: ProviderCapabilityReport;
  }): Promise<ValidationReport>;

  submitJob(input: {
    job: ApprovedComputeJob;
    attempt: PersistedAttempt;
  }): Promise<ProviderSubmissionReceipt>;

  getJobStatus(input: {
    providerJobId: string;
    sessionRef?: string | null;
  }): Promise<ProviderJobObservation>;

  cancelJob(input: {
    providerJobId: string;
    sessionRef?: string | null;
  }): Promise<ProviderCancellationObservation>;

  reconcileJob(input: {
    job: PersistedComputeJob;
    attempts: PersistedAttempt[];
  }): Promise<ReconciliationReport>;

  collectArtifacts(input: {
    job: PersistedComputeJob;
    providerJobId: string;
    outputManifest: ApprovedOutputManifest;
  }): Promise<ArtifactCollectionReport>;

  closeSession?(input: {
    sessionRef: string;
  }): Promise<SessionCloseObservation>;
}
```

The interface is conceptual TypeScript, not an existing implementation. Every method must validate its inputs and return typed evidence. Adapters must not receive unrestricted environment objects, database admin clients, or unrelated user tokens.

## 11. Provider observations and result verification

Provider observations must include:
- provider and session/job reference;
- observed state and observation timestamp;
- evidence source and provider response correlation ID;
- actual runtime/accelerator data when exposed;
- usage/quota/cost data when exposed;
- warnings and provider error classification.

The result verifier independently checks:
1. provider job/session association;
2. expected completion evidence;
3. artifact ownership, manifest, count, type, size and cryptographic hash;
4. malware/quarantine and safe archive handling;
5. model/workflow revision and license/provenance metadata;
6. approved output destination and retention behavior.

Provider process exit code zero alone does not make a job COMPLETED. Semantic quality checks must be separately declared and must not be implied by file-integrity checks.

## 12. Error taxonomy

Initial stable error codes:
- `JOB_INVALID_REQUEST`
- `JOB_UNAUTHORIZED`
- `JOB_APPROVAL_REQUIRED`
- `JOB_APPROVAL_EXPIRED`
- `JOB_APPROVAL_BINDING_MISMATCH`
- `JOB_PROVIDER_UNAVAILABLE`
- `JOB_CAPABILITY_UNKNOWN`
- `JOB_RESOURCE_UNSUPPORTED`
- `JOB_QUOTA_UNKNOWN`
- `JOB_QUOTA_EXHAUSTED`
- `JOB_COST_LIMIT_EXCEEDED`
- `JOB_SESSION_EXPIRED`
- `JOB_SUBMISSION_UNKNOWN`
- `JOB_PROVIDER_TIMEOUT`
- `JOB_PROVIDER_RATE_LIMITED`
- `JOB_CANCEL_UNCONFIRMED`
- `JOB_OUTPUT_INVALID`
- `JOB_OUTPUT_HASH_MISMATCH`
- `JOB_ARTIFACT_TRANSFER_FAILED`
- `JOB_RECONCILIATION_REQUIRED`
- `JOB_INTERNAL_ERROR`

Error code, error class, retryability, and recovery action are separate fields. Never expose provider secrets, raw notebook logs, stack traces, or private provider diagnostics to the member.

## 13. Durable ledger and concurrency

The implementation must persist:
- immutable normalized request and request hash;
- decision and approval reference;
- job state and version number;
- attempt records and provider correlation IDs;
- capability snapshots and evidence;
- state transition history;
- cancellation and reconciliation evidence;
- artifact manifest, hashes, verification results;
- quota/cost observations and approved ceilings;
- retention/deletion state.

Concurrency requirements:
- enforce one winning transition for a given expected state/version;
- enforce unique scoped idempotency keys;
- use database constraints/transactions for ownership and uniqueness;
- commit intent before provider side effects;
- use leases with fencing tokens if background workers can overlap;
- stale workers cannot overwrite newer state;
- reconcile abandoned leases and in-flight attempts after restart.

An in-memory queue is not the source of truth. The database ledger is authoritative; queue messages are delivery hints and may be duplicated.

## 14. Security and privacy boundaries

- Authenticate every job read/write and verify owner/workspace access server-side.
- Enforce tenant isolation in database policy and application checks.
- Never place provider tokens, OAuth refresh tokens, notebook secrets, or cookies in job payloads, prompts, logs, or artifact metadata.
- Use scoped short-lived credentials for artifact transfer.
- Treat notebook output, logs, filenames, metadata, and generated files as untrusted.
- Use allowlisted workflows, dependencies, packages and custom nodes with reviewed provenance and licensing.
- Restrict provider network access where the provider supports it; do not claim sandbox isolation without evidence.
- Do not pass production service-role credentials or unrestricted database access into temporary compute.
- Apply data minimization, explicit transfer approval, retention limits and deletion evidence.
- Record security-relevant events without logging sensitive payload contents.

## 15. Acceptance and adversarial tests

A mock adapter and deterministic fake provider must test at least:

**Contracts and validation**
- unknown contract version;
- malformed IDs, hashes, timestamps and enums;
- missing/unknown capability values;
- conflicting GPU/VRAM observations;
- shared memory incorrectly offered as dedicated VRAM;
- stale capability snapshot;
- required provider unavailable versus preferred provider fallback.

**Authorization**
- no approval, wrong approver, expired/revoked/consumed approval;
- altered request hash, provider, model/workflow, input, output destination or spend ceiling;
- client-supplied `approved: true` ignored;
- cross-user and cross-workspace artifact/job access denied.

**Lifecycle and reliability**
- duplicate request and duplicate queue delivery;
- concurrent state transitions with exactly one winner;
- worker crash before submission, during submission, after provider acceptance and before acknowledgement;
- provider timeout with ambiguous side effect;
- stale worker with expired lease/fencing token;
- restart with abandoned RUNNING/SUBMITTING job;
- cancellation requested while provider continues;
- reconciliation returns conflicting or incomplete evidence;
- no blind resubmission after UNKNOWN.

**Artifacts and hostile inputs**
- oversized, corrupt, wrong-type, hash-mismatched and unexpected output;
- archive traversal, symlink/reparse escape and archive bomb;
- malicious notebook, custom node, dependency, filename and provider log;
- secret leakage and unauthorized network/data access.

**Cost, quota and resource**
- unknown quota/cost blocks paid execution;
- quota exhaustion and changed provider terms;
- spend ceiling exceeded;
- unavailable accelerator and lower-spec accelerator assignment;
- model/workflow memory/backend incompatibility.

**Privacy and retention**
- private data transfer without approval denied;
- expired artifact and deletion status remains UNKNOWN without provider proof;
- provider logs/output never expose credentials or another tenant's data.

## 16. Implementation gates

1. Review this contract against the current One Brain source and database schema.
2. Decide durable storage, queue delivery, worker ownership, leases and reconciliation topology.
3. Define Defense approval verification as a server-side dependency; do not rely on client booleans.
4. Implement schema validation and state-transition tests without a live provider.
5. Implement a deterministic mock adapter and fault-injection suite.
6. Add read-only provider discovery with synthetic/non-sensitive test data.
7. Run security, concurrency, restart, cancellation and artifact tests.
8. Only then prototype one restricted provider adapter, initially manual/user-operated Colab workflow.
9. Require separate review and approval before any production deployment or paid provider execution.

## 17. Current status

**Draft contract / not implemented / no runtime verification.** No database migration, queue, worker, provider adapter, Colab connection, paid execution, or production deployment is included in this document.
