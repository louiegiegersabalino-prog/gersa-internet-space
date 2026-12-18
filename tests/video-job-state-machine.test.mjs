import { describe, expect, it } from "vitest";
import {
  evaluateVideoJobTransition,
  isTerminalVideoJobStatus,
} from "../functions/_lib/video-jobs/state-machine.js";

describe("video job lifecycle policy", () => {
  it("allows only the expected forward transitions", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "queued", nextStatus: "submitting" }).allowed).toBe(true);
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "provider_processing", providerTaskId: "task-123" }).allowed).toBe(true);
    expect(evaluateVideoJobTransition({ currentStatus: "provider_processing", nextStatus: "downloading" }).allowed).toBe(true);
    expect(evaluateVideoJobTransition({ currentStatus: "downloading", nextStatus: "validating" }).allowed).toBe(true);
    expect(evaluateVideoJobTransition({ currentStatus: "validating", nextStatus: "saved" }).allowed).toBe(true);
  });

  it("rejects skipped, backward, and unknown transitions", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "queued", nextStatus: "saved" })).toMatchObject({ allowed: false, errorCode: "INVALID_STATUS_TRANSITION" });
    expect(evaluateVideoJobTransition({ currentStatus: "downloading", nextStatus: "queued" })).toMatchObject({ allowed: false, errorCode: "INVALID_STATUS_TRANSITION" });
    expect(evaluateVideoJobTransition({ currentStatus: "queued", nextStatus: "unknown" })).toMatchObject({ allowed: false, errorCode: "INVALID_STATUS_TRANSITION" });
  });

  it("requires a provider task ID before recording provider processing", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "provider_processing" })).toMatchObject({ allowed: false, errorCode: "PROVIDER_TASK_ID_REQUIRED" });
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "provider_processing", providerTaskId: "task-123" }).allowed).toBe(true);
  });

  it("keeps ambiguous submissions reserved instead of marking them failed", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "failed" })).toMatchObject({ allowed: false, errorCode: "SUBMISSION_OUTCOME_UNKNOWN" });
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "failed", submissionDefinitelyNotCreated: true })).toMatchObject({ allowed: true, idempotent: false });
  });

  it("requires provider confirmation before failing, cancelling, or expiring active work", () => {
    for (const nextStatus of ["failed", "cancelled", "expired"]) {
      expect(evaluateVideoJobTransition({ currentStatus: "provider_processing", nextStatus })).toMatchObject({ allowed: false, errorCode: "PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN" });
      expect(evaluateVideoJobTransition({ currentStatus: "provider_processing", nextStatus, providerTaskConfirmedTerminal: true })).toMatchObject({ allowed: true, idempotent: false });
    }
  });

  it("keeps reconciliation active until a provider outcome is confirmed", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "submitting", nextStatus: "needs_reconciliation" })).toMatchObject({ allowed: true, idempotent: false });
    expect(evaluateVideoJobTransition({ currentStatus: "needs_reconciliation", nextStatus: "failed" })).toMatchObject({ allowed: false, errorCode: "PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN" });
    expect(evaluateVideoJobTransition({ currentStatus: "needs_reconciliation", nextStatus: "cancelled" })).toMatchObject({ allowed: false, errorCode: "PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN" });
    expect(evaluateVideoJobTransition({ currentStatus: "needs_reconciliation", nextStatus: "failed", submissionDefinitelyNotCreated: true })).toMatchObject({ allowed: true, idempotent: false });
    expect(evaluateVideoJobTransition({ currentStatus: "needs_reconciliation", nextStatus: "cancelled", providerTaskConfirmedTerminal: true })).toMatchObject({ allowed: true, idempotent: false });
  });

  it("treats same-state retries as idempotent and terminal states as closed", () => {
    expect(evaluateVideoJobTransition({ currentStatus: "provider_processing", nextStatus: "provider_processing" })).toMatchObject({ allowed: true, idempotent: true });
    for (const status of ["saved", "failed", "cancelled", "expired"]) {
      expect(isTerminalVideoJobStatus(status)).toBe(true);
      expect(evaluateVideoJobTransition({ currentStatus: status, nextStatus: status })).toMatchObject({ allowed: false, errorCode: "JOB_ALREADY_TERMINAL" });
      expect(evaluateVideoJobTransition({ currentStatus: status, nextStatus: "queued" })).toMatchObject({ allowed: false, errorCode: "JOB_ALREADY_TERMINAL" });
    }
  });
});
