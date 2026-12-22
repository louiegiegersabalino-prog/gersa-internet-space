import { generateWithGemini } from "./gemini.js";
import { generateWithOpenAI } from "./openai.js";
import { generateWithAnthropic } from "./anthropic.js";
import { generateWithGroq } from "./groq.js";

const ENGINES = {
  gemini: generateWithGemini,
  openai: generateWithOpenAI,
  anthropic: generateWithAnthropic,
  claude: generateWithAnthropic,
  groq: generateWithGroq,
};

function providerFallbackIsOwnerApproved(env) {
  // API-key presence is not proof of a free tier or billing approval.
  // Keep every cross-provider fallback disabled unless the owner explicitly
  // enables it in the server-side environment.
  return env.GERSA_ALLOW_PROVIDER_FALLBACK === "true";
}

function isRecoverableGeminiFailure(error) {
  const message = error?.message || "";
  const isLocationRejection =
    /user location is not supported for the api use/i.test(message);
  const isTemporaryCapacityOrServerFailure =
    /Gemini HTTP (?:429|5\d\d)\b/i.test(message);
  const isModelUnavailable = /Gemini HTTP 404\b/i.test(message);
  const isNetworkFailure =
    /Gemini network request failed/i.test(message);

  return (
    isLocationRejection ||
    isTemporaryCapacityOrServerFailure ||
    isModelUnavailable ||
    isNetworkFailure
  );
}

function shouldAutomaticallyUseGroq(provider, error, env) {
  return providerFallbackIsOwnerApproved(env) &&
    provider === "gemini" &&
    Boolean(env.GROQ_API_KEY) &&
    isRecoverableGeminiFailure(error);
}

export async function runEngine({ provider, message, env, jsonMode = false, conversationHistory = [] }) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const engine = ENGINES[selected];

  if (!engine) {
    throw new Error(`GERSA Error: Unknown provider '${selected}'`);
  }

  try {
    return {
      reply: await engine({ message, env, jsonMode, conversationHistory }),
      provider: selected
    };
  } catch (err) {
    console.error("[GERSA ENGINE ERROR]", {
      provider: selected,
      errorName: typeof err?.name === "string" ? err.name.slice(0, 80) : "Error"
    });

    // A configured fallback is still subject to the same explicit owner
    // approval gate. Never treat a configured API key as billing consent.
    const fallbackApproved = providerFallbackIsOwnerApproved(env);
    const configuredFallback = fallbackApproved && isRecoverableGeminiFailure(err)
      ? (env.FALLBACK_AI_PROVIDER || "").toLowerCase().trim()
      : "";
    const fallback = configuredFallback ||
      (shouldAutomaticallyUseGroq(selected, err, env) ? "groq" : "");

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log("[GERSA] Provider fallback selected", {
        from: selected,
        to: fallback,
        approval: "explicit-server-environment-flag"
      });
      return {
        reply: await ENGINES[fallback]({ message, env, jsonMode, conversationHistory }),
        provider: fallback
      };
    }

    throw err;
  }
}
