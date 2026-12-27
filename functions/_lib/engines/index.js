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

function isGroqFallbackEnabled(env) {
  return env.GERSA_ALLOW_PROVIDER_FALLBACK === "true" &&
    typeof env.GROQ_API_KEY === "string" &&
    env.GROQ_API_KEY.trim().length > 0;
}

function shouldAutomaticallyUseGroq(provider, error, env) {
  if (provider !== "gemini" || !isGroqFallbackEnabled(env)) return false;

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

export async function runEngine({
  provider, message, env, jsonMode = false, conversationHistory = [],
  spendGuard, capability = "conversation"
}) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const engine = ENGINES[selected];

  if (!engine) {
    throw new Error(`GERSA Error: Unknown provider '${selected}'`);
  }

  try {
    const selectedModel = selected === "gemini"
      ? (env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim()
      : selected === "groq"
        ? ((env.GROQ_MODEL || "").trim() === "llama-3.3-70b-versatile" || !(env.GROQ_MODEL || "").trim()
            ? "openai/gpt-oss-120b"
            : env.GROQ_MODEL.trim())
        : "";
    if (typeof spendGuard === "function") {
      await spendGuard({ provider: selected, model: selectedModel, capability });
    }
    return {
      reply: await engine({ message, env, jsonMode, conversationHistory }),
      provider: selected
    };
  } catch (err) {
    console.error("[GERSA ENGINE ERROR]", {
      provider: selected,
      errorName: typeof err?.name === "string" ? err.name.slice(0, 80) : "Error"
    });

    if (String(err?.code || "").startsWith("GERSA_PLATFORM_SPEND_")) throw err;

    // Groq is a paid/external provider path. Never use it unless the owner
    // explicitly enables the server-side opt-in flag. The only supported
    // fallback is Groq; legacy FALLBACK_AI_PROVIDER values cannot bypass it.
    if (!isGroqFallbackEnabled(env)) throw err;
    const configuredFallback = (
      env.FALLBACK_AI_PROVIDER || "groq"
    ).toLowerCase().trim();
    const fallback = configuredFallback === "groq" &&
      (shouldAutomaticallyUseGroq(selected, err, env) || env.FALLBACK_AI_PROVIDER)
        ? "groq"
        : "";

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log(`[GERSA] Falling back from ${selected} to ${fallback}`);
      if (typeof spendGuard === "function") {
        const fallbackModel = ((env.GROQ_MODEL || "").trim() === "llama-3.3-70b-versatile" || !(env.GROQ_MODEL || "").trim())
          ? "openai/gpt-oss-120b"
          : env.GROQ_MODEL.trim();
        await spendGuard({ provider: fallback, model: fallbackModel, capability });
      }
      return {
        reply: await ENGINES[fallback]({ message, env, jsonMode, conversationHistory }),
        provider: fallback
      };
    }

    throw err;
  }
}
