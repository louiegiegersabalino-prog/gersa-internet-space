/**
 * GERSA Input Understanding Engine v3
 * Standardized Error Definitions
 *
 * Provides consistent, structured errors for engine processing,
 * validation, security, integration, and recovery.
 */

export type EngineErrorCode =
  | "INVALID_INPUT"
  | "EMPTY_INPUT"
  | "INPUT_TOO_LONG"
  | "SCHEMA_VALIDATION_FAILED"
  | "ANALYSIS_FAILED"
  | "LANGUAGE_DETECTION_FAILED"
  | "INTENT_DETECTION_FAILED"
  | "CONTEXT_RESOLUTION_FAILED"
  | "REFERENCE_RESOLUTION_FAILED"
  | "SECURITY_CHECK_FAILED"
  | "AUTHORITY_CHECK_FAILED"
  | "MEMORY_ACCESS_FAILED"
  | "MEMORY_CONFLICT"
  | "ADAPTER_FAILURE"
  | "TIMEOUT"
  | "RESOURCE_LIMIT_EXCEEDED"
  | "CANCELLED"
  | "INTERNAL_ERROR";

export type EngineErrorCategory =
  | "input"
  | "validation"
  | "analysis"
  | "context"
  | "security"
  | "memory"
  | "integration"
  | "resource"
  | "system";

export type EngineErrorSeverity =
  | "info"
  | "warning"
  | "error"
  | "critical";

export interface EngineErrorDetails {
  field?: string;
  expected?: string;
  received?: string;
  stage?: string;
  reason?: string;
  correlation_id?: string;
}

export interface EngineErrorOptions {
  code: EngineErrorCode;
  category: EngineErrorCategory;
  severity: EngineErrorSeverity;
  message: string;
  retryable?: boolean;
  details?: EngineErrorDetails;
  cause?: unknown;
}

/**
 * Standard engine error class.
 */
export class GersaEngineError extends Error {
  readonly code: EngineErrorCode;
  readonly category: EngineErrorCategory;
  readonly severity: EngineErrorSeverity;
  readonly retryable: boolean;
  readonly details?: EngineErrorDetails;
  readonly cause?: unknown;

  constructor(options: EngineErrorOptions) {
    super(options.message);

    this.name = "GersaEngineError";
    this.code = options.code;
    this.category = options.category;
    this.severity = options.severity;
    this.retryable = options.retryable ?? false;
    this.details = options.details;
    this.cause = options.cause;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      category: this.category,
      severity: this.severity,
      message: this.message,
      retryable: this.retryable,
      details: this.details
    };
  }
}

/**
 * Creates a standardized engine error.
 */
export function createEngineError(
  options: EngineErrorOptions
): GersaEngineError {
  return new GersaEngineError(options);
}

/**
 * Safely converts unknown errors into a standard format.
 */
export function normalizeEngineError(
  error: unknown
): GersaEngineError {
  if (error instanceof GersaEngineError) {
    return error;
  }

  if (error instanceof Error) {
    return createEngineError({
      code: "INTERNAL_ERROR",
      category: "system",
      severity: "error",
      message: error.message || "An unexpected engine error occurred.",
      cause: error
    });
  }

  return createEngineError({
    code: "INTERNAL_ERROR",
    category: "system",
    severity: "error",
    message: "An unknown engine error occurred.",
    details: {
      reason: "Non-Error value was thrown."
    },
    cause: error
  });
}
