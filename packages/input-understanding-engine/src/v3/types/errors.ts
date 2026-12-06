/**
 * GERSA Input Understanding Engine v3
 * Standardized Error Definitions
 *
 * Separates safe public diagnostics from internal causes.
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

function redactSensitiveText(value: string): string {
  return value
    .replace(/\bBearer\s+[^\s,;]+/gi, "Bearer [REDACTED]")
    .replace(/((?:api[_-]?key|access[_-]?token|secret|password)\s*[:=]\s*)[^\s,;]+/gi, "$1[REDACTED]");
}

function safePublicDetails(details?: EngineErrorDetails): EngineErrorDetails | undefined {
  if (!details) return undefined;

  const safe: EngineErrorDetails = {};
  if (details.field !== undefined) safe.field = redactSensitiveText(details.field).slice(0, 128);
  if (details.expected !== undefined) safe.expected = redactSensitiveText(details.expected).slice(0, 256);
  if (details.stage !== undefined) safe.stage = redactSensitiveText(details.stage).slice(0, 128);
  if (details.correlation_id !== undefined) safe.correlation_id = redactSensitiveText(details.correlation_id).slice(0, 128);

  // received and reason are intentionally omitted from public serialization:
  // they can contain raw user content, tokens, or internal exception details.
  return Object.keys(safe).length > 0 ? safe : undefined;
}

export class GersaEngineError extends Error {
  readonly code: EngineErrorCode;
  readonly category: EngineErrorCategory;
  readonly severity: EngineErrorSeverity;
  readonly retryable: boolean;
  readonly details?: EngineErrorDetails;
  readonly cause?: unknown;

  constructor(options: EngineErrorOptions) {
    super(redactSensitiveText(options.message));
    this.name = "GersaEngineError";
    this.code = options.code;
    this.category = options.category;
    this.severity = options.severity;
    this.retryable = options.retryable ?? false;
    this.details = options.details ? { ...options.details } : undefined;
    this.cause = options.cause;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      name: this.name,
      code: this.code,
      category: this.category,
      severity: this.severity,
      message: redactSensitiveText(this.message),
      retryable: this.retryable,
      details: safePublicDetails(this.details)
    };
  }
}

export function createEngineError(
  options: EngineErrorOptions
): GersaEngineError {
  return new GersaEngineError(options);
}

/**
 * Unknown exceptions are not safe to expose. Keep the original as an internal
 * cause and return a generic public message.
 */
export function normalizeEngineError(error: unknown): GersaEngineError {
  if (error instanceof GersaEngineError) {
    return error;
  }

  return createEngineError({
    code: "INTERNAL_ERROR",
    category: "system",
    severity: "error",
    message: "An unexpected engine error occurred.",
    cause: error
  });
}
