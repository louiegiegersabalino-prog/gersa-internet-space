const TERMINAL_STATUSES = new Set(["saved", "failed", "cancelled", "expired"]);

const ALLOWED_TRANSITIONS = new Map([
  ["queued", new Set(["submitting", "failed", "cancelled", "expired"])],
  ["submitting", new Set(["provider_processing", "needs_reconciliation", "failed"])],
  ["needs_reconciliation", new Set(["provider_processing", "downloading", "validating", "failed", "cancelled"])],
  ["provider_processing", new Set(["downloading", "needs_reconciliation", "failed", "cancelled", "expired"])],
  ["downloading", new Set(["validating", "needs_reconciliation", "failed"])],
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

  if (
    ["needs_reconciliation", "provider_processing"].includes(currentStatus) &&
    ["failed", "cancelled", "expired"].includes(nextStatus) &&
    providerTaskConfirmedTerminal !== true &&
    !(currentStatus === "needs_reconciliation" && submissionDefinitelyNotCreated === true)
  ) {
    return { allowed: false, errorCode: "PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN" };
  }

  return { allowed: true, idempotent: false, errorCode: null };
}

export function isTerminalVideoJobStatus(status) {
  return TERMINAL_STATUSES.has(status);
}
