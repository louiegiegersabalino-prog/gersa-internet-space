/**
 * GERSA Input Understanding Engine v3
 * Pipeline Configuration
 *
 * Defines runtime options, resource limits, cancellation,
 * and execution controls for the processing pipeline.
 */

import type {
  ExecutionEnvironment,
  ProcessingMode
} from "../types/metadata.js";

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

export const DEFAULT_PIPELINE_RESOURCE_LIMITS:
  Readonly<PipelineResourceLimits> = Object.freeze({
    max_input_characters: 10000,
    max_tasks: 50,
    max_entities: 100,
    max_context_references: 50,
    max_processing_time_ms: 15000
  });

export const DEFAULT_PIPELINE_FEATURES:
  Readonly<PipelineFeatureOptions> = Object.freeze({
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

export const DEFAULT_PIPELINE_OPTIONS:
  Readonly<Omit<PipelineOptions, "signal">> = Object.freeze({
    processing_mode: "standard",
    execution_environment: "unknown",

    resources: DEFAULT_PIPELINE_RESOURCE_LIMITS,
    features: DEFAULT_PIPELINE_FEATURES,

    collect_metrics: true,
    enable_debug_logging: false
  });

/**
 * Creates pipeline options using safe defaults.
 * Nested settings are merged individually.
 */
export function createPipelineOptions(
  overrides: Partial<Omit<PipelineOptions, "signal">> & {
    signal?: AbortSignal;
  } = {}
): PipelineOptions {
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

/**
 * Checks whether processing has been cancelled.
 */
export function isPipelineCancelled(
  options: PipelineOptions
): boolean {
  return options.signal?.aborted ?? false;
}

/**
 * Throws when processing has been cancelled.
 */
export function throwIfPipelineCancelled(
  options: PipelineOptions
): void {
  if (isPipelineCancelled(options)) {
    throw new Error("GERSA pipeline processing was cancelled.");
  }
}

/**
 * Validates resource limit configuration.
 */
export function validatePipelineOptions(
  options: PipelineOptions
): string[] {
  const errors: string[] = [];

  const limits = options.resources;

  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value <= 0) {
      errors.push(
        `Resource limit '${key}' must be a positive safe integer.`
      );
    }
  }

  return errors;
}
