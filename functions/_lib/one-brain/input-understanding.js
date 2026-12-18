/**
 * Adapter boundary for GERSA Input Understanding Engine V3.
 *
 * The engine is dependency-injected so the One Brain core stays testable and
 * provider-neutral. Production composition must pass the real V3 pipeline
 * and a reviewed analyzer registry; an empty/default analyzer set is never
 * treated as successful understanding.
 */
export function createInputUnderstandingAdapter({
  runPipeline,
  analyzers,
  options = {}
} = {}) {
  if (typeof runPipeline !== "function") {
    throw new TypeError("A valid Input Understanding V3 pipeline is required.");
  }

  if (!Array.isArray(analyzers) || analyzers.length === 0) {
    throw new TypeError("At least one reviewed Input Understanding analyzer is required.");
  }

  return async function understand(message, context = {}) {
    if (typeof message !== "string" || !message.trim()) {
      throw new TypeError("A non-empty message is required for understanding.");
    }

    const result = await runPipeline(
      {
        content: message,
        ...(typeof context.sessionId === "string" ? { session_id: context.sessionId } : {}),
        ...(typeof context.projectId === "string" ? { project_id: context.projectId } : {})
      },
      analyzers,
      options
    );

    if (!result || result.success !== true || !result.result) {
      // Do not expose internal engine errors or turn pipeline failure into
      // fabricated intent. The caller may log the normalized error securely.
      const error = new Error("Input Understanding could not reliably process this request.");
      error.code = "INPUT_UNDERSTANDING_FAILED";
      error.internalError = result?.error ?? null;
      throw error;
    }

    const understanding = result.result;
    if (
      typeof understanding.primary_intent !== "string" ||
      typeof understanding.needs_user_clarification !== "boolean" ||
      !understanding.clarification ||
      !understanding.risk ||
      !understanding.authority
    ) {
      throw new TypeError("Input Understanding returned an incomplete structured result.");
    }

    return understanding;
  };
}

/**
 * Creates the currently available deterministic V3 baseline. This baseline
 * covers the implemented Filipino/English/Taglish language analyzer and the
 * conservative phrase-rule intent analyzer. It is not worldwide multilingual
 * understanding; unsupported or ambiguous intents remain unknown.
 */
export async function createBaselineInputUnderstanding(options = {}) {
  const [
    { runInputUnderstandingPipeline },
    { createLanguageAnalyzer },
    { createIntentAnalyzer }
  ] = await Promise.all([
    import("../../../packages/input-understanding-engine/src/v3/core/pipeline.ts"),
    import("../../../packages/input-understanding-engine/src/v3/analyzers/language/LanguageAnalyzer.ts"),
    import("../../../packages/input-understanding-engine/src/v3/analyzers/intent/IntentAnalyzer.ts")
  ]);

  return createInputUnderstandingAdapter({
    runPipeline: runInputUnderstandingPipeline,
    analyzers: [createLanguageAnalyzer(), createIntentAnalyzer()],
    options: { execution_environment: "edge", ...options }
  });
}
