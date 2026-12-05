@@ -1,124 +1,2 @@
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
  processing_time_ms?: number;
}

export interface ReproducibilityMetadata {
  replay_supported: boolean;
  input_hash?: string;
  context_version?: string;
  policy_version?: string;
  analyzer_versions?: Record<string, string>;
}

export interface EngineMetadata {
  request: RequestMetadata;
  processing: ProcessingMetadata;
  reproducibility: ReproducibilityMetadata;
}

/**
 * Creates a unique request identifier.
 */
export function createRequestId(): string {
  return globalThis.crypto.randomUUID();
}

/**
 * Creates initial request metadata.
 */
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

/**
 * Creates initial processing metadata.
 */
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
    execution_environment:
      options.execution_environment ?? "unknown",
    started_at: new Date().toISOString()
  };
}

/**
 * Finalizes processing metadata.
 */
export function completeProcessingMetadata(
  metadata: ProcessingMetadata
): ProcessingMetadata {
  const completedAt = new Date();
  const startedAt = new Date(metadata.started_at);

  const processingTime = Math.max(
    0,
    completedAt.getTime() - startedAt.getTime()
  );

  return {
    ...metadata,
    completed_at: completedAt.toISOString(),
    processing_time_ms: processingTime
  };
}
