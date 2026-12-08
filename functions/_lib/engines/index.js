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

export async function runEngine({ provider, message, env }) {
  const selected = (
    provider || env.DEFAULT_AI_PROVIDER || "gemini"
  ).toLowerCase().trim();

  const engine = ENGINES[selected];

  if (!engine) {
    throw new Error(`GERSA Error: Unknown provider '${selected}'`);
  }

  try {
    return {
      reply: await engine({ message, env }),
      provider: selected
    };
  } catch (err) {
    console.error(`[GERSA] ${selected} failed:`, err.message);

    // Cloudflare edge egress can be geolocated incorrectly by Google.
    // If Gemini rejects only because of request location, use Groq when
    // its server-side key is configured, even without a manual fallback.
    const isGeminiLocationError =
      selected === "gemini" &&
      /user location is not supported for the api use/i.test(err?.message || "");

    const configuredFallback = (
      env.FALLBACK_AI_PROVIDER || ""
    ).toLowerCase().trim();

    const fallback = configuredFallback ||
      (isGeminiLocationError && env.GROQ_API_KEY ? "groq" : "");

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log(`[GERSA] Falling back from ${selected} to ${fallback}`);
      return {
        reply: await ENGINES[fallback]({ message, env }),
        provider: fallback
      };
    }

    throw err;
  }
}
