
/**
 * GERSA Input Understanding Engine v3
 * Public Entry Point
 *
 * Central export point for the v3 engine.
 */

// Core
export {
  runInputUnderstandingPipeline,
} from "./core/pipeline.js";

export type {
  PipelineAnalyzer,
  PipelineResult,
} from "./core/pipeline.js";

export {
  AnalyzerSet,
  createAnalyzerSet,
} from "./core/AnalyzerSet.js";

// Pipeline Options
export {
  createPipelineOptions,
  validatePipelineOptions,
  isPipelineCancelled,
  throwIfPipelineCancelled,
} from "./core/PipelineOptions.js";

export type {
  PipelineOptions,
  PipelineResourceLimits,
  PipelineFeatureOptions,
} from "./core/PipelineOptions.js";

// Canonical Schema
export {
  InputUnderstandingSchema,
  validateInputUnderstanding,
} from "./types/schema.js";

// Domain Types
export type * from "./types/domain.js";

// Error Handling
export {
  EngineErrorCode,
  EngineErrorCategory,
  EngineErrorSeverity,
  GersaEngineError,
  createEngineError,
  normalizeEngineError,
} from "./types/errors.js";

export type {
  EngineErrorDetails,
  CreateEngineErrorOptions,
} from "./types/errors.js";

// Metadata
export {
  ENGINE_NAME,
  ENGINE_VERSION,
  SCHEMA_VERSION,
  ProcessingMode,
  ExecutionEnvironment,
  createRequestId,
  createRequestMetadata,
  createProcessingMetadata,
  completeProcessingMetadata,
} from "./types/metadata.js";

export type {
  RequestMetadata,
  ProcessingMetadata,
  ReproducibilityMetadata,
  EngineMetadata,
} from "./types/metadata.js";
