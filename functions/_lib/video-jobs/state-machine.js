const TERMINAL_STATUSES = new Set(["saved", "failed", "cancelled", "expired"]);

const ALLOWED_TRANSITIONS = new Map([
  ["queued", new Set(["submitting", "cancelled"])],
  ["submitting", new Set(["provider_processing", "failed"])],
  ["provider_processing", new Set(["downloading", "failed", "expired"])],
  ["downloading", new Set(["validating", "failed"])],
  ["validating", new Set(["saved", "failed"])],
]);

/**
 * Pure lifecycle policy for server-side orchestration.
 * This helper does not authenticate callers, write the database, or release capacity.
 */
export function evaluateVideoJobTransition({
  currentStatus,
  nextStatus,
  providerTaskId = null,
  submissionDefinitelyNotCreated = false,
  providerTaskConfirmedTerminal = false,
}) {
  if (TERMINAL_STATUSES.has(currentStatus)) {
    return { allowed: false, errorCode: "JOB_ALREADY_TERMINAL" };
  }

  if (currentStatus === nextStatus) {
    return { allowed: true, idempotent: true, errorCode: null };
  }

  const allowedNext = ALLOWED_TRANSITIONS.get(currentStatus);
  if (!allowedNext?.has(nextStatus)) {
    return { allowed: false, errorCode: "INVALID_STATUS_TRANSITION" };
  }

  if (currentStatus === "submitting" && nextStatus === "provider_processing") {
    if (typeof providerTaskId !== "string" || providerTaskId.trim().length === 0) {
      return { allowed: false, errorCode: "PROVIDER_TASK_ID_REQUIRED" };
    }
  }

  if (currentStatus === "submitting" && nextStatus === "failed" && submissionDefinitelyNotCreated !== true) {
    return { allowed: false, errorCode: "SUBMISSION_OUTCOME_UNKNOWN" };
  }

  if (currentStatus === "provider_processing" && nextStatus === "expired" && providerTaskConfirmedTerminal !== true) {
    return { allowed: false, errorCode: "PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN" };
  }

  return { allowed: true, idempotent: false, errorCode: null };
}

export function isTerminalVideoJobStatus(status) {
  return TERMINAL_STATUSES.has(status);
}
