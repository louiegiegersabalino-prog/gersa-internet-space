import { runEngine } from "../engines/index.js";
import { createOneBrain } from "./core.js";
import { createCapabilityRegistry } from "./capability-registry.js";
import { createBaselineInputUnderstanding } from "./input-understanding.js";

/**
 * Connects the existing provider engine to the shared One Brain contract.
 * Media, web research, and automation remain unavailable until real handlers
 * are implemented and tested.
 */
export async function createProductionOneBrain({ provider, env, understand, runEngineFn = runEngine } = {}) {
  if (!env || typeof env !== "object") throw new TypeError("A runtime environment is required.");
  const inputUnderstanding = understand ??
    await createBaselineInputUnderstanding({ execution_environment: "edge" });

  const textHandler = async ({ message }) => {
    const response = await runEngineFn({ provider, message, env });
    return {
      reply: response,
      provider: response?.provider ?? provider
    };
  };

  const capabilities = createCapabilityRegistry([
    { id: "conversation", execute: textHandler },
    { id: "creative", execute: textHandler },
    { id: "technical", execute: textHandler },
    { id: "analysis", execute: textHandler },
    { id: "planning", execute: textHandler },
    { id: "decision_support", execute: textHandler },
    { id: "code_generation", execute: textHandler }
  ]);
  return createOneBrain({ understand: inputUnderstanding, capabilities });
}
