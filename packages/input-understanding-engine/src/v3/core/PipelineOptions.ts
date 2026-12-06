/**
 * GERSA Input Understanding Engine v3
 * Pipeline Configuration
 *
 * Defines validated runtime options and resource ceilings aligned
 * with the canonical InputUnderstanding schema.
 */

import type {
  ExecutionEnvironment,
  ProcessingMode
} from "../types/metadata.js";
import { createEngineError } from "../types/errors.js";

export interface PipelineResourceLimits {
  max_input_characters: number;
  max_tasks: number;
  max_entities: number;
  max_context_references: number;
  max_processing_time_ms: number;
}

export interface PipelineFeatureOptions {
  language_detection: boolean;
  intent_detection: boolean;
  entity_extraction: boolean;
  context_resolution: boolean;
  reference_resolution: boolean;
  instruction_analysis: boolean;
  risk_assessment: boolean;
  evidence_analysis: boolean;
  clarification_detection: boolean;
}

export interface PipelineOptions {
  processing_mode: ProcessingMode;
  execution_environment: ExecutionEnvironment;
  resources: PipelineResourceLimits;
  features: PipelineFeatureOptions;
  signal?: AbortSignal;
  collect_metrics: boolean;
  enable_debug_logging: boolean;
}

export type PipelineOptionsOverrides = {
  processing_mode?: ProcessingMode;
  execution_environment?: ExecutionEnvironment;
  resources?: Partial<PipelineResourceLimits>;
  features?: Partial<PipelineFeatureOptions>;
  signal?: AbortSignal;
  collect_metrics?: boolean;
  enable_debug_logging?: boolean;
};

export const DEFAULT_PIPELINE_RESOURCE_LIMITS: Readonly<PipelineResourceLimits> =
  Object.freeze({
    max_input_characters: 10000,
    max_tasks: 50,
    max_entities: 100,
    // Context relevant_context_ids has a canonical schema maximum of 30.
    max_context_references: 50,
    max_processing_time_ms: 15000
  });

export const MAX_PIPELINE_RESOURCE_LIMITS: Readonly<PipelineResourceLimits> =
  Object.freeze({
    max_input_characters: 10000,
    max_tasks: 50,
    max_entities: 100,
    max_context_references: 50,
    max_processing_time_ms: 120000
  });

export const DEFAULT_PIPELINE_FEATURES: Readonly<PipelineFeatureOptions> =
  Object.freeze({
    language_detection: true,
    intent_detection: true,
    entity_extraction: true,
    context_resolution: true,
    reference_resolution: true,
    instruction_analysis: true,
    risk_assessment: true,
    evidence_analysis: true,
    clarification_detection: true
  });

export const DEFAULT_PIPELINE_OPTIONS: Readonly<Omit<PipelineOptions, "signal">> =
  Object.freeze({
    processing_mode: "standard",
    execution_environment: "unknown",
    resources: DEFAULT_PIPELINE_RESOURCE_LIMITS,
    features: DEFAULT_PIPELINE_FEATURES,
    collect_metrics: true,
    enable_debug_logging: false
  });

const PROCESSING_MODES: readonly ProcessingMode[] = [
  "standard",
  "low_resource",
  "offline",
  "replay"
];

const EXECUTION_ENVIRONMENTS: readonly ExecutionEnvironment[] = [
  "browser",
  "cloud",
  "edge",
  "local",
  "unknown"
];

const OPTION_KEYS = new Set([
  "processing_mode",
  "execution_environment",
  "resources",
  "features",
  "signal",
  "collect_metrics",
  "enable_debug_logging"
]);

const RESOURCE_KEYS = Object.keys(DEFAULT_PIPELINE_RESOURCE_LIMITS) as Array<
  keyof PipelineResourceLimits
>;
const FEATURE_KEYS = Object.keys(DEFAULT_PIPELINE_FEATURES) as Array<
  keyof PipelineFeatureOptions
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Returns a fresh options object. Partial nested overrides are supported.
 * Malformed nested objects are rejected instead of being silently spread.
 */
export function createPipelineOptions(
  overrides: PipelineOptionsOverrides = {}
): PipelineOptions {
  if (!isRecord(overrides)) {
    throw new TypeError("Pipeline options must be a plain object.");
  }

  if (overrides.resources !== undefined && !isRecord(overrides.resources)) {
    throw new TypeError("Pipeline resources must be a plain object.");
  }

  if (overrides.features !== undefined && !isRecord(overrides.features)) {
    throw new TypeError("Pipeline features must be a plain object.");
  }

  return {
    ...DEFAULT_PIPELINE_OPTIONS,
    ...overrides,
    resources: {
      ...DEFAULT_PIPELINE_RESOURCE_LIMITS,
      ...overrides.resources
    },
    features: {
      ...DEFAULT_PIPELINE_FEATURES,
      ...overrides.features
    },
    signal: overrides.signal
  };
}

export function isPipelineCancelled(options: PipelineOptions): boolean {
  return options.signal?.aborted ?? false;
}

export function throwIfPipelineCancelled(options: PipelineOptions): void {
  if (isPipelineCancelled(options)) {
    throw createEngineError({
      code: "CANCELLED",
      category: "system",
      severity: "warning",
      message: "Pipeline processing was cancelled."
    });
  }
}

/**
 * Validates the complete runtime configuration, including values which
 * TypeScript types cannot protect at runtime (for example JSON overrides).
 */
export function validatePipelineOptions(options: unknown): string[] {
  const errors: string[] = [];

  if (!isRecord(options)) {
    return ["Pipeline options must be a plain object."];
  }

  for (const key of Object.keys(options)) {
    if (!OPTION_KEYS.has(key)) {
      errors.push("Unknown pipeline option: " + key);
    }
  }

  if (!PROCESSING_MODES.includes(options.processing_mode as ProcessingMode)) {
    errors.push("Processing mode is invalid.");
  }

  if (!EXECUTION_ENVIRONMENTS.includes(options.execution_environment as ExecutionEnvironment)) {
    errors.push("Execution environment is invalid.");
  }

  if (!isRecord(options.resources)) {
    errors.push("Resource limits must be a plain object.");
  } else {
    for (const key of Object.keys(options.resources)) {
      if (!RESOURCE_KEYS.includes(key as keyof PipelineResourceLimits)) {
        errors.push("Unknown resource limit: " + key);
      }
    }

    for (const key of RESOURCE_KEYS) {
      const value = options.resources[key];
      const maximum = MAX_PIPELINE_RESOURCE_LIMITS[key];

      if (!Number.isSafeInteger(value) || (value as number) <= 0) {
        errors.push("Resource limit '" + key + "' must be a positive safe integer.");
      } else if ((value as number) > maximum) {
        errors.push("Resource limit '" + key + "' exceeds the supported maximum of " + maximum + ".");
      }
    }
  }

  if (!isRecord(options.features)) {
    errors.push("Feature options must be a plain object.");
  } else {
    for (const key of Object.keys(options.features)) {
      if (!FEATURE_KEYS.includes(key as keyof PipelineFeatureOptions)) {
        errors.push("Unknown pipeline feature: " + key);
      }
    }

    for (const key of FEATURE_KEYS) {
      if (typeof options.features[key] !== "boolean") {
        errors.push("Feature '" + key + "' must be a boolean.");
      }
    }
  }

  if (typeof options.collect_metrics !== "boolean") {
    errors.push("collect_metrics must be a boolean.");
  }

  if (typeof options.enable_debug_logging !== "boolean") {
    errors.push("enable_debug_logging must be a boolean.");
  }

  if (options.signal !== undefined) {
    const signal = options.signal as AbortSignal;
    if (
      !signal ||
      typeof signal.aborted !== "boolean" ||
      typeof signal.addEventListener !== "function" ||
      typeof signal.removeEventListener !== "function"
    ) {
      errors.push("signal must be a valid AbortSignal.");
    }
  }

  return errors;
}
