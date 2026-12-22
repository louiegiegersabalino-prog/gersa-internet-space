import { generateWithGemini } from "./gemini.js";
import { generateWithOpenAI } from "./openai.js";
import { generateWithAnthropic } from "./anthropic.js";
import { generateWithGroq } from "./groq.js";
import {
  getProviderDefinition,
  getProviderRegistry,
  isProviderEligibleForAutomaticFallback
} from "./registry.js";
import { classifyProviderFailure, isSafeAutomaticFallbackFailure } from "./router-policy.js";

const ENGINES = {
  gemini: generateWithGemini,
  openai: generateWithOpenAI,
  anthropic: generateWithAnthropic,
  groq: generateWithGroq,
};

export { getProviderRegistry };

function providerFallbackIsOwnerApproved(env) {
  // API-key presence is not proof of a free tier or billing approval.
  // Keep every cross-provider fallback disabled unless the owner explicitly
  // enables it in the server-side environment.
  return env.GERSA_ALLOW_PROVIDER_FALLBACK === "true";
}

export async function runEngine({ provider, message, env, jsonMode = false, conversationHistory = [] }) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const definition = getProviderDefinition(selected);
  // Resolve aliases once through the registry; keep one canonical engine map.
  const engine = definition ? ENGINES[definition.id] : undefined;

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
    const fallbackApproved = providerFallbackIsOwnerApproved(env);
    const recoverableFailure = isSafeAutomaticFallbackFailure(err);

    console.error("[GERSA ENGINE ERROR]", {
      provider: selected,
      failureKind,
      errorName: typeof err?.name === "string" ? err.name.slice(0, 80) : "Error"
    });

    // Only a recoverable Gemini failure may route to the explicitly approved,
    // configured Groq fallback. A configured key alone never grants approval.
    const configuredFallback = (
      fallbackApproved &&
      selected === "gemini" &&
      recoverableFailure &&
      isProviderEligibleForAutomaticFallback(
        (env.FALLBACK_AI_PROVIDER || "groq").toLowerCase().trim(),
        env
      )
    )
      ? (env.FALLBACK_AI_PROVIDER || "groq").toLowerCase().trim()
      : "";

    if (configuredFallback && configuredFallback !== selected) {
      console.log("[GERSA] Provider fallback selected", {
        from: selected,
        to: configuredFallback,
        reason: failureKind,
        approval: "explicit-server-environment-flag"
      });
      return {
        reply: await ENGINES[configuredFallback]({ message, env, jsonMode, conversationHistory }),
        provider: configuredFallback
      };
    }

    throw err;
  }
}
