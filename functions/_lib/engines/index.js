import { generateWithGemini } from "./gemini.js";
import { generateWithOpenAI } from "./openai.js";
import { generateWithAnthropic } from "./anthropic.js";
import { generateWithGroq } from "./groq.js";
import { getProviderDefinition, isProviderEligibleForAutomaticFallback } from "./registry.js";
import { classifyProviderFailure, isSafeAutomaticFallbackFailure } from "./router-policy.js";

const ENGINES = {
  gemini: generateWithGemini,
  openai: generateWithOpenAI,
  anthropic: generateWithAnthropic,
  claude: generateWithAnthropic,
  groq: generateWithGroq,
};

export { getProviderRegistry } from "./registry.js";

export async function runEngine({ provider, message, env, jsonMode = false, conversationHistory = [] }) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const definition = getProviderDefinition(selected);
  const engine = ENGINES[selected];

  if (!definition || !engine) {
    throw new Error(`GERSA Error: Unknown provider '${selected}'`);
  }

  try {
    return {
      reply: await engine({ message, env, jsonMode, conversationHistory }),
      provider: selected
    };
  } catch (err) {
    const failureKind = classifyProviderFailure(err);
    const recoverableFailure = isSafeAutomaticFallbackFailure(err);
    console.error("[GERSA ENGINE ERROR]", {
      provider: selected,
      failureKind,
      errorName: typeof err?.name === "string" ? err.name.slice(0, 80) : "Error"
    });

    // Both configured and automatic fallbacks are limited to recoverable
    // provider failures. Authentication, invalid-request, and policy errors
    // must surface instead of being hidden by a second provider request.
    const configuredFallbackCandidate = (
      env.FALLBACK_AI_PROVIDER || ""
    ).toLowerCase().trim();
    const configuredFallback = recoverableFailure &&
      isProviderEligibleForAutomaticFallback(configuredFallbackCandidate, env)
      ? configuredFallbackCandidate
      : "";
    const automaticFallbackAllowed =
      selected === "gemini" &&
      isProviderEligibleForAutomaticFallback("groq", env) &&
      recoverableFailure;
    const fallback = configuredFallback ||
      (automaticFallbackAllowed ? "groq" : "");

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log("[GERSA] Provider fallback selected", {
        from: selected,
        to: fallback,
        reason: configuredFallback ? "configured" : failureKind
      });
      return {
        reply: await ENGINES[fallback]({ message, env, jsonMode, conversationHistory }),
        provider: fallback
      };
    }

    throw err;
  }
}
