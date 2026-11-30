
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
    return await engine({ message, env });
  } catch (err) {
    console.error(`[GERSA] ${selected} failed:`, err.message);

    const fallback = (
      env.FALLBACK_AI_PROVIDER || ""
    ).toLowerCase().trim();

    if (fallback && fallback !== selected && ENGINES[fallback]) {
      console.log(`[GERSA] Falling back to ${fallback}`);
      return await ENGINES[fallback]({ message, env });
    }

    throw err;
  }
}
