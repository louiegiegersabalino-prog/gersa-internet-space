import { generateWithGemini } from "./gemini.js";
import { generateWithGroq } from "./groq.js";

const ENGINES = Object.freeze({
  gemini: generateWithGemini,
  groq: generateWithGroq
});

function shouldAutomaticallyUseGroq(provider, error, env) {
  if (provider !== "gemini" || !env.GROQ_API_KEY) return false;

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

export async function runEngine({ provider, message, env, jsonMode = false, conversationHistory = [] }) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const engine = Object.hasOwn(ENGINES, selected) ? ENGINES[selected] : null;

  if (typeof engine !== "function") {
    throw new Error(`GERSA Error: Provider is not enabled by the server policy '${selected}'`);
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

    // Keep an explicitly configured fallback authoritative for existing
    // deployments. Otherwise, automatically use Groq for Gemini location
    // rejection and transient capacity/server/network failures.
    const configuredFallback = (
      env.FALLBACK_AI_PROVIDER || ""
    ).toLowerCase().trim();
    const fallback = configuredFallback
      ? (configuredFallback === "groq" ? "groq" : "")
      : (shouldAutomaticallyUseGroq(selected, err, env) ? "groq" : "");

    if (configuredFallback && configuredFallback !== "groq") {
      console.warn("[GERSA] Ignoring unsupported configured fallback provider", {
        provider: configuredFallback.slice(0, 40)
      });
    }

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log(`[GERSA] Falling back from ${selected} to ${fallback}`);
      return {
        reply: await ENGINES[fallback]({ message, env, jsonMode, conversationHistory }),
        provider: fallback
      };
    }

    throw err;
  }
}
