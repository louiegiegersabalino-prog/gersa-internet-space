import {
  createOneBrainResult,
  validateOneBrainMessage
} from "./contracts.js";
import { createOneBrainPlan } from "./planner.js";
import { routeOneBrainIntent } from "./router.js";

/**
 * Creates a provider-neutral One Brain orchestrator.
 *
 * Input understanding and capability execution are injected dependencies.
 * This keeps the core independent from Gemini/Groq and lets Assistant and
 * AI Studio share the same server-side orchestration contract.
 */
export function createOneBrain({ understand, capabilities = {}, authorize } = {}) {
  if (typeof understand !== "function") {
    throw new TypeError("One Brain requires an Input Understanding function.");
  }

  return Object.freeze({
    async process({ message, context = null, authorization = null } = {}) {
      const normalizedMessage = validateOneBrainMessage(message);
      const understanding = await understand(normalizedMessage, { context });

      if (!understanding || typeof understanding !== "object") {
        throw new TypeError("Input Understanding returned an invalid result.");
      }

      const route = routeOneBrainIntent(understanding);

      if (route.needsClarification) {
        return createOneBrainResult({
          status: "needs_clarification",
          understanding,
          reason: route.reason
        });
      }

      const plan = createOneBrainPlan({
        capability: route.capability,
        understanding
      });

      const registered = typeof capabilities.get === "function\n        ? capabilities.get(route.capability)\n        : capabilities[route.capability];
      if (!registered) {
        return createOneBrainResult({
          status: "capability_unavailable",
          capability: route.capability,
          understanding,
          plan,
          reason: "The required capability is not connected yet."
        });
      }

      const handler = typeof registered === "function"
        ? registered
        : registered.execute;
      const requiresApproval = typeof registered === "object" &&
        registered.requiresApproval === true;

      if (typeof handler !== "function") {
        throw new TypeError("A registered capability must provide an execute function.");
      }

      const approvalRequired = plan.requiresHumanReview || requiresApproval;
      const approved = approvalRequired &&
        typeof authorize === "function" &&
        await authorize({
          authorization,
          capability: route.capability,
          understanding,
          plan
        }) === true;

      if (approvalRequired && !approved) {
        return createOneBrainResult({
          status: "pending_approval",
          capability: route.capability,
          understanding,
          plan,
          reason: "Human approval is required before this capability can execute."
        });
      }

      const output = await handler({
        message: normalizedMessage,
        understanding,
        context,
        authorization
      });

      return createOneBrainResult({
        status: "completed",
        capability: route.capability,
        understanding,
        plan,
        output
      });
    }
  });
}
