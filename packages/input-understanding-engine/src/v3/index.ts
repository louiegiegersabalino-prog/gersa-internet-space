/**
 * GERSA Input Understanding Engine v3
 * Public Entry Point
 *
 * Central export point for the v3 engine.
 */

export { runInputUnderstandingPipeline } from "./core/pipeline.js";
export type {
  PipelineAnalyzer,
  PipelineInput,
  PipelineExecutionResult,
  PipelineResult,
  AnalyzerOutput
} from "./core/pipeline.js";

export { AnalyzerSet, createAnalyzerSet } from "./core/AnalyzerSet.js";

export {
  createPipelineOptions,
  validatePipelineOptions,
  isPipelineCancelled,
  throwIfPipelineCancelled,
  DEFAULT_PIPELINE_OPTIONS,
  DEFAULT_PIPELINE_RESOURCE_LIMITS,
  MAX_PIPELINE_RESOURCE_LIMITS,
  DEFAULT_PIPELINE_FEATURES
} from "./core/PipelineOptions.js";

export type {
  PipelineOptions,
  PipelineOptionsOverrides,
  PipelineResourceLimits,
  PipelineFeatureOptions
} from "./core/PipelineOptions.js";

export {
  InputUnderstandingSchema,
  MessageTypeSchema,
  IntentSchema,
  LanguageSchema,
  IntentCandidateSchema,
  EntitySchema,
  NegationSchema,
  ContextReferenceSchema,
  ContextSchema,
  TaskDependencySchema,
  TaskSchema,
  TemporalEventSchema,
  TemporalSchema,
  ConfidenceSchema,
  UncertaintySchema,
  ClarificationSchema,
  CorrectionSchema,
  AuthoritySchema,
  RiskSchema,
  EvidenceProvenanceSchema,
  EvidenceSchema,
  MemoryAssessmentSchema,
  ProcessingModeSchema,
  ExecutionEnvironmentSchema,
  RequestMetadataSchema,
  ProcessingMetadataSchema,
  ReproducibilityMetadataSchema,
  EngineMetadataSchema,
  MAX_INPUT_CHARACTERS,
  validateInputUnderstanding,
  safeValidateInputUnderstanding
} from "./types/schema.js";

export type {
  InputUnderstanding,
  Intent,
  MessageType,
  LanguageAssessment,
  IntentCandidate,
  Entity,
  Negation,
  ContextReference,
  TaskDependency,
  Task,
  TemporalEvent,
  Temporal,
  Confidence,
  Uncertainty,
  Clarification,
  Correction,
  Authority,
  Risk,
  EvidenceProvenance,
  Evidence,
  MemoryAssessment,
  ProcessingMode as SchemaProcessingMode,
  ExecutionEnvironment as SchemaExecutionEnvironment,
  RequestMetadataContract,
  ProcessingMetadataContract,
  ReproducibilityMetadataContract,
  EngineMetadataContract
} from "./types/schema.js";

export type {
  EngineVersion,
  Language,
  ConfidenceLevel,
  RiskLevel,
  UncertaintyType,
  InstructionSource,
  InputMessage,
  InputUnderstandingResult
} from "./types/domain.js";

export {
  GersaEngineError,
  createEngineError,
  normalizeEngineError
} from "./types/errors.js";

export type {
  EngineErrorCode,
  EngineErrorCategory,
  EngineErrorSeverity,
  EngineErrorDetails,
  EngineErrorOptions
} from "./types/errors.js";

export {
  ENGINE_NAME,
  ENGINE_VERSION,
  SCHEMA_VERSION,
  createRequestId,
  createRequestMetadata,
  createProcessingMetadata,
  completeProcessingMetadata
} from "./types/metadata.js";

export type {
  ProcessingMode,
  ExecutionEnvironment,
  RequestMetadata,
  ProcessingMetadata,
  ReproducibilityMetadata,
  EngineMetadata
} from "./types/metadata.js";

export { IntentAnalyzer, createIntentAnalyzer } from "./analyzers/intent/IntentAnalyzer.js";
export { LanguageAnalyzer, createLanguageAnalyzer } from "./analyzers/language/LanguageAnalyzer.js";
