
/**
 * GERSA Input Understanding Engine v3
 * Core Processing Pipeline
 *
 * Coordinates analyzers, enforces resource limits,
 * supports feature controls and cancellation,
 * tracks reproducibility, and validates final output.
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
  validatePipelineOptions,
  type PipelineOptions,
  type PipelineFeatureOptions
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
  version?: string;
  feature?: keyof PipelineFeatureOptions;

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
    analyzers_skipped: number;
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
  originalInput: string,
  normalizedInput: string,
  requestMetadata: ReturnType<typeof createRequestMetadata>,
  processingMetadata: ReturnType<typeof createProcessingMetadata>
): InputUnderstanding {
  return {
    schema_version: SCHEMA_VERSION,
    engine_version: ENGINE_VERSION,

    original_input: originalInput,
    normalized_input: normalizedInput,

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
        input_hash: createInputHash(originalInput),
        context_version: "1.0.0",
        policy_version: "1.0.0",
        analyzer_versions: {}
      }
    }
  };
}

function validateInput(input: PipelineInput): {
  original: string;
  normalized: string;
} {
  if (!input || typeof input.content !== "string") {
    throw createEngineError({
      code: "INVALID_INPUT",
      category: "input",
      severity: "error",
      message: "Pipeline input must contain a text message."
    });
  }

  const normalized = input.content.trim();

  if (!normalized) {
    throw createEngineError({
      code: "EMPTY_INPUT",
      category: "input",
      severity: "warning",
      message: "Input message cannot be empty."
    });
  }

  return {
    original: input.content,
    normalized
  };
}

function validateAnalyzers(analyzers: PipelineAnalyzer[]): string[] {
  const errors: string[] = [];
  const names = new Set<string>();

  if (!Array.isArray(analyzers) || analyzers.length === 0) {
    return ["At least one analyzer must be registered."];
  }

  for (const analyzer of analyzers) {
    if (
      !analyzer ||
      typeof analyzer.name !== "string" ||
      !analyzer.name.trim() ||
      typeof analyzer.analyze !== "function"
    ) {
      errors.push("Every analyzer must have a name and analyze function.");
      continue;
    }

    if (names.has(analyzer.name)) {
      errors.push(`Duplicate analyzer name: ${analyzer.name}`);
    }

    names.add(analyzer.name);
  }

  return errors;
}

function createAbortError(timedOut: boolean) {
  if (timedOut) {
    return createEngineError({
      code: "TIMEOUT",
      category: "resource",
      severity: "error",
      message: "Pipeline processing time limit exceeded.",
      retryable: true
    });
  }

  return createEngineError({
    code: "CANCELLED",
    category: "system",
    severity: "warning",
    message: "Pipeline processing was cancelled."
  });
}

function throwIfAborted(
  signal: AbortSignal,
  timedOut: () => boolean
): void {
  if (signal.aborted) {
    throw createAbortError(timedOut());
  }
}

async function executeAnalyzer(
  analyzer: PipelineAnalyzer,
  input: string,
  current: InputUnderstanding,
  options: PipelineOptions,
  timedOut: () => boolean
): Promise<AnalyzerOutput> {
  const signal = options.signal!;

  throwIfAborted(signal, timedOut);

  let abortHandler: (() => void) | undefined;

  const abortPromise = new Promise<never>((_, reject) => {
    abortHandler = () => reject(createAbortError(timedOut()));
    signal.addEventListener("abort", abortHandler, { once: true });
  });

  try {
    return await Promise.race([
      Promise.resolve().then(() =>
        analyzer.analyze(input, current, options)
      ),
      abortPromise
    ]);
  } finally {
    if (abortHandler) {
      signal.removeEventListener("abort", abortHandler);
    }
  }
}

function mergeSection<T extends object>(
  current: T,
  update?: Partial<T>
): T {
  if (!update) {
    return current;
  }

  return {
    ...current,
    ...update
  };
}

function mergeAnalyzerOutput(
  current: InputUnderstanding,
  output: AnalyzerOutput
): InputUnderstanding {
  return {
    ...current,
    ...output,

    language: mergeSection(current.language, output.language),
    negation: mergeSection(current.negation, output.negation),
    context: mergeSection(current.context, output.context),
    temporal: mergeSection(current.temporal, output.temporal),
    confidence: mergeSection(current.confidence, output.confidence),
    uncertainty: mergeSection(current.uncertainty, output.uncertainty),
    clarification: mergeSection(current.clarification, output.clarification),
    authority: mergeSection(current.authority, output.authority),
    risk: mergeSection(current.risk, output.risk),
    evidence: mergeSection(current.evidence, output.evidence),

    metadata: current.metadata
  };
}

function validateResourceLimits(
  result: InputUnderstanding,
  options: PipelineOptions
): void {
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

export async function runInputUnderstandingPipeline(
  input: PipelineInput,
  analyzers: PipelineAnalyzer[] = [],
  overrides: Partial<Omit<PipelineOptions, "signal">> & {
    signal?: AbortSignal;
  } = {}
): Promise<PipelineExecutionResult> {
  const startedAt = Date.now();

  let analyzersExecuted = 0;
  let analyzersSkipped = 0;

  const controller = new AbortController();
  const externalSignal = overrides.signal;

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  const abortFromExternalSignal = () => {
    controller.abort();
  };

  try {
    const inputValues = validateInput(input);

    const options = createPipelineOptions({
      ...overrides,
      signal: controller.signal
    });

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

    const analyzerErrors = validateAnalyzers(analyzers);

    if (analyzerErrors.length > 0) {
      throw createEngineError({
        code: "ANALYSIS_FAILED",
        category: "analysis",
        severity: "error",
        message: "Analyzer registration is invalid.",
        details: {
          reason: analyzerErrors.join(" ")
        }
      });
    }

    if (
      inputValues.original.length >
      options.resources.max_input_characters
    ) {
      throw createEngineError({
        code: "INPUT_TOO_LONG",
        category: "resource",
        severity: "error",
        message: "Input exceeds the configured character limit."
      });
    }

    externalSignal?.addEventListener(
      "abort",
      abortFromExternalSignal,
      { once: true }
    );

    if (externalSignal?.aborted) {
      controller.abort();
    }

    throwIfAborted(controller.signal, () => timedOut);

    timeoutHandle = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, options.resources.max_processing_time_ms);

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
      inputValues.original,
      inputValues.normalized,
      requestMetadata,
      processingMetadata
    );

    const analyzerVersions: Record<string, string> = {};

    for (const analyzer of analyzers) {
      throwIfAborted(controller.signal, () => timedOut);

      if (
        analyzer.feature &&
        options.features[analyzer.feature] === false
      ) {
        analyzersSkipped += 1;
        continue;
      }

      if (Date.now() - startedAt >= options.resources.max_processing_time_ms) {
        timedOut = true;
        controller.abort();
        throw createAbortError(true);
      }

      let output: AnalyzerOutput;

      try {
        output = await executeAnalyzer(
          analyzer,
          inputValues.normalized,
          result,
          options,
          () => timedOut
        );
      } catch (error) {
        if (controller.signal.aborted) {
          throw createAbortError(timedOut);
        }

        throw createEngineError({
          code: "ANALYSIS_FAILED",
          category: "analysis",
          severity: "error",
          message: `Analyzer '${analyzer.name}' failed.`,
          details: {
            stage: analyzer.name,
            reason: error instanceof Error
              ? error.message
              : "Unknown analyzer error."
          },
          cause: error
        });
      }

      throwIfAborted(controller.signal, () => timedOut);

      if (!output || typeof output !== "object" || Array.isArray(output)) {
        throw createEngineError({
          code: "ANALYSIS_FAILED",
          category: "analysis",
          severity: "error",
          message: `Analyzer '${analyzer.name}' returned invalid output.`
        });
      }

      result = mergeAnalyzerOutput(result, output);

      analyzersExecuted += 1;

      if (analyzer.version) {
        analyzerVersions[analyzer.name] = analyzer.version;
      }

      validateResourceLimits(result, options);
    }

    throwIfAborted(controller.signal, () => timedOut);

    result = {
      ...result,
      metadata: {
        ...result.metadata,
        processing: completeProcessingMetadata(
          result.metadata.processing
        ),
        reproducibility: {
          ...result.metadata.reproducibility,
          analyzer_versions: analyzerVersions
        }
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
            .map(issue =>
              `${issue.path.join(".")}: ${issue.message}`
            )
            .join("; ")
        }
      });
    }

    return {
      success: true,
      result: validated.data,
      metrics: {
        processing_time_ms: Date.now() - startedAt,
        analyzers_executed: analyzersExecuted,
        analyzers_skipped: analyzersSkipped
      }
    };
  } catch (error) {
    const normalizedError = normalizeEngineError(error);

    return {
      success: false,
      error: normalizedError,
      metrics: {
        processing_time_ms: Date.now() - startedAt,
        analyzers_executed: analyzersExecuted,
        analyzers_skipped: analyzersSkipped
      }
    };
  } finally {
    if (timeoutHandle !== undefined) {
      clearTimeout(timeoutHandle);
    }

    externalSignal?.removeEventListener(
      "abort",
      abortFromExternalSignal
    );
  }
}
