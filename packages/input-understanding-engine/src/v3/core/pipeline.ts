
/**
 * GERSA Input Understanding Engine v3
 * Core Processing Pipeline
 *
 * Coordinates analyzers, enforces resource limits,
 * validates structured output, and standardizes failures.
 */

import {
  InputUnderstandingSchema,
  type InputUnderstanding
} from "../types/schema.js";

import {
  ENGINE_VERSION,
  SCHEMA_VERSION,
  createRequestMetadata,
  createProcessingMetadata,
  completeProcessingMetadata
} from "../types/metadata.js";

import {
  createEngineError,
  normalizeEngineError
} from "../types/errors.js";

import {
  createPipelineOptions,
  throwIfPipelineCancelled,
  validatePipelineOptions,
  type PipelineOptions
} from "./PipelineOptions.js";

export interface PipelineInput {
  content: string;
  session_id?: string;
  project_id?: string;
  user_id?: string;
}

export type AnalyzerOutput = Partial<
  Omit<
    InputUnderstanding,
    | "schema_version"
    | "engine_version"
    | "original_input"
    | "normalized_input"
    | "metadata"
  >
>;

export interface PipelineAnalyzer {
  name: string;
  analyze(
    input: string,
    current: InputUnderstanding,
    options: PipelineOptions
  ): Promise<AnalyzerOutput> | AnalyzerOutput;
}

export interface PipelineExecutionResult {
  success: boolean;
  result?: InputUnderstanding;
  error?: ReturnType<typeof normalizeEngineError>;
  metrics: {
    processing_time_ms: number;
    analyzers_executed: number;
  };
}

function createInputHash(input: string): string {
  let hash = 2166136261;

  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}

function createInitialResult(
  input: string,
  options: PipelineOptions,
  requestMetadata: ReturnType<typeof createRequestMetadata>,
  processingMetadata: ReturnType<typeof createProcessingMetadata>
): InputUnderstanding {
  return {
    schema_version: SCHEMA_VERSION,
    engine_version: ENGINE_VERSION,

    original_input: input,
    normalized_input: input.trim(),

    message_type: "unknown",
    primary_intent: "unknown",
    intent_candidates: [],

    language: {
      detected_language: "unknown",
      languages_detected: [],
      is_multilingual: false,
      confidence: 0
    },

    entities: [],

    negation: {
      detected: false,
      scope: null,
      target: null,
      targets: [],
      temporary: false,
      conditional: false,
      cancellation: false
    },

    context: {
      has_context: false,
      topic: null,
      project: null,
      unresolved_references: [],
      referenced_items: [],
      relevant_context_ids: [],
      references: []
    },

    tasks: [],

    temporal: {
      detected: false,
      events: [],
      timezone: null,
      conflicts: []
    },

    confidence: {
      overall: 0,
      language: 0,
      intent: 0,
      context: 0,
      entities: 0,
      references: 0,
      interpretation: 0
    },

    uncertainty: {
      detected: true,
      reasons: ["No analyzers have provided an assessment yet."],
      missing_information: [],
      types: ["other"]
    },

    clarification: {
      required: false,
      reason: null,
      questions: []
    },

    corrections: [],

    memory_assessment: {
      relevant_memory_ids: [],
      stale_memory_ids: [],
      conflicting_memory_ids: [],
      access_decision: "not_applicable"
    },

    authority: {
      instruction_source: "user",
      contains_quoted_instructions: false,
      contains_external_instructions: false,
      authorization_required: false,
      conflicts: []
    },

    risk: {
      level: "none",
      reasons: [],
      verification_required: false,
      human_review_required: false,
      impact: null,
      reversible: true,
      safe_alternatives: []
    },

    evidence: {
      verification_required: false,
      sources: ["user_input"],
      unsupported_claims: [],
      provenance: []
    },

    needs_user_clarification: false,

    metadata: {
      request: requestMetadata,
      processing: processingMetadata,
      reproducibility: {
        replay_supported: true,
        input_hash: createInputHash(input),
        context_version: "1.0.0",
        policy_version: "1.0.0",
        analyzer_versions: {}
      }
    }
  };
}

function validateInput(input: PipelineInput): string {
  if (!input || typeof input.content !== "string") {
    throw createEngineError({
      code: "INVALID_INPUT",
      category: "input",
      severity: "error",
      message: "Pipeline input must contain a text message."
    });
  }

  const content = input.content.trim();

  if (!content) {
    throw createEngineError({
      code: "EMPTY_INPUT",
      category: "input",
      severity: "warning",
      message: "Input message cannot be empty."
    });
  }

  return content;
}

export async function runInputUnderstandingPipeline(
  input: PipelineInput,
  analyzers: PipelineAnalyzer[] = [],
  overrides: Partial<Omit<PipelineOptions, "signal">> & {
    signal?: AbortSignal;
  } = {}
): Promise<PipelineExecutionResult> {
  const startedAt = Date.now();
  let analyzersExecuted = 0;

  try {
    const content = validateInput(input);
    const options = createPipelineOptions(overrides);

    const optionErrors = validatePipelineOptions(options);

    if (optionErrors.length > 0) {
      throw createEngineError({
        code: "INVALID_INPUT",
        category: "validation",
        severity: "error",
        message: "Pipeline configuration is invalid.",
        details: {
          reason: optionErrors.join(" ")
        }
      });
    }

    if (content.length > options.resources.max_input_characters) {
      throw createEngineError({
        code: "INPUT_TOO_LONG",
        category: "resource",
        severity: "error",
        message: "Input exceeds the configured character limit."
      });
    }

    throwIfPipelineCancelled(options);

    const requestMetadata = createRequestMetadata({
      session_id: input.session_id,
      project_id: input.project_id,
      user_id: input.user_id
    });

    const processingMetadata = createProcessingMetadata({
      processing_mode: options.processing_mode,
      execution_environment: options.execution_environment
    });

    let result = createInitialResult(
      content,
      options,
      requestMetadata,
      processingMetadata
    );

    for (const analyzer of analyzers) {
      throwIfPipelineCancelled(options);

      if (Date.now() - startedAt > options.resources.max_processing_time_ms) {
        throw createEngineError({
          code: "TIMEOUT",
          category: "resource",
          severity: "error",
          message: "Pipeline processing time limit exceeded.",
          retryable: true
        });
      }

      const output = await analyzer.analyze(
        content,
        result,
        options
      );

      throwIfPipelineCancelled(options);

      result = {
        ...result,
        ...output,
        metadata: result.metadata
      };

      analyzersExecuted += 1;

      if (result.entities.length > options.resources.max_entities) {
        throw createEngineError({
          code: "RESOURCE_LIMIT_EXCEEDED",
          category: "resource",
          severity: "error",
          message: "Entity limit exceeded."
        });
      }

      if (result.tasks.length > options.resources.max_tasks) {
        throw createEngineError({
          code: "RESOURCE_LIMIT_EXCEEDED",
          category: "resource",
          severity: "error",
          message: "Task limit exceeded."
        });
      }

      if (
        result.context.relevant_context_ids.length >
        options.resources.max_context_references
      ) {
        throw createEngineError({
          code: "RESOURCE_LIMIT_EXCEEDED",
          category: "resource",
          severity: "error",
          message: "Context reference limit exceeded."
        });
      }
    }

    throwIfPipelineCancelled(options);

    result = {
      ...result,
      metadata: {
        ...result.metadata,
        processing: completeProcessingMetadata(
          result.metadata.processing
        )
      }
    };

    const validated = InputUnderstandingSchema.safeParse(result);

    if (!validated.success) {
      throw createEngineError({
        code: "SCHEMA_VALIDATION_FAILED",
        category: "validation",
        severity: "error",
        message: "Pipeline output failed schema validation.",
        details: {
          stage: "final_validation",
          reason: validated.error.issues
            .map(issue => `${issue.path.join(".")}: ${issue.message}`)
            .join("; ")
        }
      });
    }

    return {
      success: true,
      result: validated.data,
      metrics: {
        processing_time_ms: Date.now() - startedAt,
        analyzers_executed: analyzersExecuted
      }
    };
  } catch (error) {
    const normalizedError = normalizeEngineError(error);

    return {
      success: false,
      error: normalizedError,
      metrics: {
        processing_time_ms: Date.now() - startedAt,
        analyzers_executed: analyzersExecuted
      }
    };
  }
}
