import { runEngine } from "../engines/index.js";
import { generateImageWithWorkersAI } from "../image-generation.js";
import { createOneBrain } from "./core.js";
import { createCapabilityRegistry } from "./capability-registry.js";
import { createBaselineInputUnderstanding } from "./input-understanding.js";

function throwQuotaResponse(response) {
  if (!response) return;
  const error = new Error("GERSA usage limit reached.");
  error.response = response;
  throw error;
}

/**
 * Connects the existing text providers and the existing Cloudflare image
 * endpoint implementation to the One Brain capability contract.
 * Video rendering and other media handlers remain unavailable until a
 * separately reviewed, cost-approved provider is connected.
 */
export async function createProductionOneBrain({
  provider,
  env,
  understand,
  runEngineFn = runEngine,
  generateImageFn = generateImageWithWorkersAI,
  checkUsageLimit
} = {}) {
  if (!env || typeof env !== "object") {
    throw new TypeError("A runtime environment is required.");
  }

  const inputUnderstanding = understand ??
    await createBaselineInputUnderstanding({ execution_environment: "edge" });

  const consume = async (action) => {
    if (typeof checkUsageLimit === "function") {
      throwQuotaResponse(await checkUsageLimit(action));
    }
  };

  const textHandler = async ({ message }) => {
    await consume("chat");
    return {
      reply: await runEngineFn({ provider, message, env }),
      provider
    };
  };

  const capabilities = [
    { id: "conversation", execute: textHandler },
    { id: "creative", execute: textHandler },
    { id: "technical", execute: textHandler },
    { id: "analysis", execute: textHandler },
    { id: "planning", execute: textHandler },
    { id: "decision_support", execute: textHandler },
    { id: "code_generation", execute: textHandler }
  ];

  if (env.AI && typeof env.AI.run === "function") {
    const imageHandler = async ({ message }) => {
      await consume("image");
      return generateImageFn({ prompt: message, env });
    };
    capabilities.push(
      { id: "image_generation", execute: imageHandler },
      { id: "sketching", execute: imageHandler },
      { id: "drawing", execute: imageHandler },
      { id: "lettering", execute: imageHandler }
    );
  }

  return createOneBrain({
    understand: inputUnderstanding,
    capabilities: createCapabilityRegistry(capabilities)
  });
}
