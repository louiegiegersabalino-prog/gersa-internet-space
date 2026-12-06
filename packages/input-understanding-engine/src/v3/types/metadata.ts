/**
 * GERSA Input Understanding Engine v3
 * Engine Metadata Definitions
 *
 * Defines versioning, request tracking, processing information,
 * and reproducibility metadata.
 */

export const ENGINE_NAME = "GERSA Input Understanding Engine";
export const ENGINE_VERSION = "3.0.0" as const;
export const SCHEMA_VERSION = "3.0.0" as const;

export type ProcessingMode =
  | "standard"
  | "low_resource"
  | "offline"
  | "replay";

export type ExecutionEnvironment =
  | "browser"
  | "cloud"
  | "edge"
  | "local"
  | "unknown";

export interface RequestMetadata {
  request_id: string;
  session_id?: string;
  project_id?: string;
  user_id?: string;
  created_at: string;
}

export interface ProcessingMetadata {
  engine_name: typeof ENGINE_NAME;
  engine_version: typeof ENGINE_VERSION;
  schema_version: typeof SCHEMA_VERSION;
  processing_mode: ProcessingMode;
  execution_environment: ExecutionEnvironment;
  started_at: string;
  completed_at?: string;
  processing_time_ms: number;
}

export interface ReproducibilityMetadata {
  /**
   * False until a complete replay executor and captured execution
   * environment are implemented. A hash alone does not make a run replayable.
   */
  replay_supported: boolean;
  input_hash: string;
  context_version: string;
  policy_version: string;
  analyzer_versions: Record<string, string>;
}

export interface EngineMetadata {
  request: RequestMetadata;
  processing: ProcessingMetadata;
  reproducibility: ReproducibilityMetadata;
}

/**
 * Creates a cryptographically random UUID.
 * Requires Web Crypto, available in supported browsers, Node.js, and Workers.
 */
export function createRequestId(): string {
  const cryptoApi = globalThis.crypto;

  if (!cryptoApi?.getRandomValues) {
    throw new Error("A secure random source is required to create request IDs.");
  }

  if (typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (value) =>
    value.toString(16).padStart(2, "0")
  );

  return [
    hex.slice(0, 4).join(""),
    hex.slice(4, 6).join(""),
    hex.slice(6, 8).join(""),
    hex.slice(8, 10).join(""),
    hex.slice(10, 16).join("")
  ].join("-");
}

export function createRequestMetadata(
  options: {
    session_id?: string;
    project_id?: string;
    user_id?: string;
  } = {}
): RequestMetadata {
  return {
    request_id: createRequestId(),
    ...options,
    created_at: new Date().toISOString()
  };
}

export function createProcessingMetadata(
  options: {
    processing_mode?: ProcessingMode;
    execution_environment?: ExecutionEnvironment;
  } = {}
): ProcessingMetadata {
  return {
    engine_name: ENGINE_NAME,
    engine_version: ENGINE_VERSION,
    schema_version: SCHEMA_VERSION,
    processing_mode: options.processing_mode ?? "standard",
    execution_environment: options.execution_environment ?? "unknown",
    started_at: new Date().toISOString(),
    processing_time_ms: 0
  };
}

export function completeProcessingMetadata(
  metadata: ProcessingMetadata
): ProcessingMetadata {
  const startedAt = Date.parse(metadata.started_at);

  if (!Number.isFinite(startedAt)) {
    throw new RangeError("Processing metadata contains an invalid started_at timestamp.");
  }

  const completedAt = new Date();

  return {
    ...metadata,
    completed_at: completedAt.toISOString(),
    processing_time_ms: Math.max(0, completedAt.getTime() - startedAt)
  };
}
