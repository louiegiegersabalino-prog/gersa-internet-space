import { runEngine } from "../engines/index.js";
import { generateImageForAuthenticatedUser } from "../image-generation.js";
import { createOneBrain } from "./core.js";
import { createCapabilityRegistry } from "./capability-registry.js";
import { createBaselineInputUnderstanding } from "./input-understanding.js";

/**
 * Connects One Brain to existing text and image engines.
 * Other specialized capabilities remain unavailable until real handlers exist.
 */
export async function createProductionOneBrain({
  provider, env, token, supabaseUrl, anonKey, understand, runEngineFn = runEngine
} = {}) {
  if (!env || typeof env !== "object") throw new TypeError("A runtime environment is required.");
  const inputUnderstanding = understand ??
    await createBaselineInputUnderstanding({ execution_environment: "edge" });

  const textHandler = async ({ message }) => {
    const response = await runEngineFn({ provider, message, env });
    return { reply: response, provider: response?.provider ?? provider };
  };

  const imageHandler = async ({ message }) => {
    const result = await generateImageForAuthenticatedUser({
      prompt: message, env, token, supabaseUrl, anonKey
    });
    return {
      image: result.image,
      mimeType: result.mimeType,
      model: result.model,
      provider: "workers-ai"
    };
  };

  const capabilities = createCapabilityRegistry([
    { id: "conversation", execute: textHandler },
    { id: "creative", execute: textHandler },
    { id: "technical", execute: textHandler },
    { id: "analysis", execute: textHandler },
    { id: "planning", execute: textHandler },
    { id: "decision_support", execute: textHandler },
    { id: "code_generation", execute: textHandler },
    { id: "image_generation", execute: imageHandler }
  ]);
  return createOneBrain({ understand: inputUnderstanding, capabilities });
}
