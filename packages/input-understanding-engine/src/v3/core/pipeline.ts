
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
  MAX_INPUT_CHARACTERS,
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
  type PipelineOptionsOverrides,
  type PipelineFeatureOptions
} from "./PipelineOptions.js";

export interface PipelineInput {
  content: string;
  session_id?: string;
  project_id?: string;
  user_id?: string;
}

type DeepPartial<T> =
  T extends readonly (infer U)[]
    ? Array<DeepPartial<U>>
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/**
 * Analyzer outputs may partially update nested assessment objects.
 * The pipeline owns schema/version/input/metadata fields and rejects
 * attempts to write them at runtime.
 */
export type AnalyzerOutput = DeepPartial<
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

/** Backward-compatible public result name. */
export type PipelineResult = PipelineExecutionResult;

function monotonicNow(): number {
  return globalThis.performance?.now?.() ?? Date.now();
}

async function createInputHash(input: string): Promise<string> {
  const cryptoApi = globalThis.crypto;

  if (!cryptoApi?.subtle || typeof TextEncoder === "undefined") {
    throw createEngineError({
      code: "INTERNAL_ERROR",
      category: "system",
      severity: "critical",
      message: "Secure input fingerprinting is unavailable in this runtime."
    });
  }

  const digest = await cryptoApi.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input)
  );

  const hex = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");

  return "sha256:" + hex;
}

function createInitialResult(
  originalInput: string,
  normalizedInput: string,
  requestMetadata: ReturnType<typeof createRequestMetadata>,
  processingMetadata: ReturnType<typeof createProcessingMetadata>,
  inputHash: string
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
        replay_supported: false,
        input_hash: inputHash,
        // Explicitly marked unversioned until their own version registries exist.
        context_version: "unversioned",
        policy_version: "unversioned",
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
  const validFeatures = new Set<keyof PipelineFeatureOptions>([
    "language_detection",
    "intent_detection",
    "entity_extraction",
    "context_resolution",
    "reference_resolution",
    "instruction_analysis",
    "risk_assessment",
    "evidence_analysis",
    "clarification_detection"
  ]);

  if (!Array.isArray(analyzers) || analyzers.length === 0) {
    return ["At least one analyzer must be registered."];
  }

  for (const analyzer of analyzers) {
    if (
      !analyzer ||
      typeof analyzer !== "object" ||
      Array.isArray(analyzer) ||
      typeof analyzer.name !== "string" ||
      analyzer.name.trim().length === 0 ||
      analyzer.name !== analyzer.name.trim() ||
      typeof analyzer.analyze !== "function"
    ) {
      errors.push("Every analyzer must have a trimmed name and analyze function.");
      continue;
    }

    if (names.has(analyzer.name)) {
      errors.push("Duplicate analyzer name: " + analyzer.name);
    }
    names.add(analyzer.name);

    if (
      analyzer.version !== undefined &&
      (
        typeof analyzer.version !== "string" ||
        analyzer.version.trim().length === 0 ||
        analyzer.version !== analyzer.version.trim()
      )
    ) {
      errors.push("Analyzer version must be a non-empty trimmed string: " + analyzer.name);
    }

    if (analyzer.feature !== undefined && !validFeatures.has(analyzer.feature)) {
      errors.push("Analyzer has an unsupported feature: " + analyzer.name);
    }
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

function createAnalyzerOptions(options: PipelineOptions): PipelineOptions {
  return Object.freeze({
    ...options,
    resources: Object.freeze({ ...options.resources }),
    features: Object.freeze({ ...options.features })
  }) as PipelineOptions;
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
    if (signal.aborted) abortHandler();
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

const PROTECTED_ANALYZER_FIELDS = new Set([
  "schema_version",
  "engine_version",
  "original_input",
  "normalized_input",
  "metadata"
]);

const WRITABLE_ANALYZER_FIELDS = new Set([
  "message_type",
  "primary_intent",
  "intent_candidates",
  "language",
  "entities",
  "negation",
  "context",
  "tasks",
  "temporal",
  "confidence",
  "uncertainty",
  "clarification",
  "corrections",
  "memory_assessment",
  "authority",
  "risk",
  "evidence",
  "needs_user_clarification"
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function cloneJsonLike<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => cloneJsonLike(item)) as T;
  }

  if (isPlainRecord(value)) {
    const clone: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (key === "__proto__" || key === "prototype" || key === "constructor") {
        continue;
      }
      clone[key] = cloneJsonLike(entry);
    }
    return clone as T;
  }

  return value;
}

function deepMerge(current: unknown, update: unknown): unknown {
  if (isPlainRecord(current) && isPlainRecord(update)) {
    const merged: Record<string, unknown> = { ...current };

    for (const [key, value] of Object.entries(update)) {
      if (key === "__proto__" || key === "prototype" || key === "constructor") {
        continue;
      }

      merged[key] = Object.prototype.hasOwnProperty.call(current, key)
        ? deepMerge(current[key], value)
        : cloneJsonLike(value);
    }

    return merged;
  }

  // Arrays are complete replacements, not index-wise merges.
  return cloneJsonLike(update);
}

function mergeAnalyzerOutput(
  current: InputUnderstanding,
  output: AnalyzerOutput
): InputUnderstanding {
  if (!isPlainRecord(output)) {
    throw createEngineError({
      code: "ANALYSIS_FAILED",
      category: "analysis",
      severity: "error",
      message: "Analyzer output must be a plain object."
    });
  }

  for (const key of Object.keys(output)) {
    if (PROTECTED_ANALYZER_FIELDS.has(key)) {
      throw createEngineError({
        code: "SECURITY_CHECK_FAILED",
        category: "security",
        severity: "error",
        message: "Analyzer attempted to modify pipeline-owned data.",
        details: { stage: "analyzer_output_validation", field: key }
      });
    }

    if (!WRITABLE_ANALYZER_FIELDS.has(key)) {
      throw createEngineError({
        code: "ANALYSIS_FAILED",
        category: "analysis",
        severity: "error",
        message: "Analyzer returned an unsupported output field.",
        details: { stage: "analyzer_output_validation", field: key }
      });
    }
  }

  const merged = cloneJsonLike(current) as InputUnderstanding;
  const mutableMerged = merged as unknown as Record<string, unknown>;
  const currentRecord = current as unknown as Record<string, unknown>;

  for (const [key, value] of Object.entries(output)) {
    mutableMerged[key] = deepMerge(currentRecord[key], value);
  }

  // Pipeline-owned fields are retained from the trusted current state.
  mutableMerged.schema_version = current.schema_version;
  mutableMerged.engine_version = current.engine_version;
  mutableMerged.original_input = current.original_input;
  mutableMerged.normalized_input = current.normalized_input;
  mutableMerged.metadata = current.metadata;

  return merged;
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
    result.context.relevant_context_ids.length > 30 ||
    result.context.relevant_context_ids.length > options.resources.max_context_references ||
    (result.context.references?.length ?? 0) > options.resources.max_context_references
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
  overrides: PipelineOptionsOverrides = {}
): Promise<PipelineExecutionResult> {
  const startedAt = monotonicNow();

  let analyzersExecuted = 0;
  let analyzersSkipped = 0;

  const controller = new AbortController();
  const externalSignal = overrides?.signal;

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  const abortFromExternalSignal = () => {
    controller.abort();
  };

  try {
    const inputValues = validateInput(input);

    let options: PipelineOptions;

    try {
      options = createPipelineOptions({
        ...overrides,
        signal: controller.signal
      });
    } catch {
      throw createEngineError({
        code: "INVALID_INPUT",
        category: "validation",
        severity: "error",
        message: "Pipeline configuration must use valid plain objects."
      });
    }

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

    const inputHash = await createInputHash(inputValues.original);

    let result = createInitialResult(
      inputValues.original,
      inputValues.normalized,
      requestMetadata,
      processingMetadata,
      inputHash
    );

    const analyzerVersions = new Map<string, string>();

    for (const analyzer of analyzers) {
      throwIfAborted(controller.signal, () => timedOut);

      if (
        analyzer.feature &&
        options.features[analyzer.feature] === false
      ) {
        if (options.collect_metrics) analyzersSkipped += 1;
        continue;
      }

      if (monotonicNow() - startedAt >= options.resources.max_processing_time_ms) {
        timedOut = true;
        controller.abort();
        throw createAbortError(true);
      }

      let output: AnalyzerOutput;

      try {
        output = await executeAnalyzer(
          analyzer,
          inputValues.normalized,
          cloneJsonLike(result),
          createAnalyzerOptions(options),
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
          message: "An analyzer failed during execution.",
          details: {
            stage: "analyzer_execution",
            reason: "Analyzer execution failed; the original cause remains internal."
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
          message: "An analyzer returned invalid output."
        });
      }

      result = mergeAnalyzerOutput(result, output);

      if (options.collect_metrics) analyzersExecuted += 1;

      analyzerVersions.set(analyzer.name, analyzer.version ?? "unversioned");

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
          analyzer_versions: Object.fromEntries(analyzerVersions)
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
        processing_time_ms: monotonicNow() - startedAt,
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
        processing_time_ms: monotonicNow() - startedAt,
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
