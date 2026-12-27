import {
  createOneBrainResult,
  validateOneBrainMessage
} from "./contracts.js";
import { createOneBrainPlan } from "./planner.js";
import { routeOneBrainIntent } from "./router.js";

export function createOneBrain({ understand, capabilities = {}, authorize } = {}) {
  if (typeof understand !== "function") {
    throw new TypeError("One Brain requires an Input Understanding function.");
  }

  return Object.freeze({
    async process({ message, context = null, authorization = null } = {}) {
      const normalizedMessage = validateOneBrainMessage(message);
      // Context is passed directly so the V3 adapter can read sessionId/projectId.
      const understanding = await understand(normalizedMessage, context ?? {});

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

      const registered = typeof capabilities.get === "function"
        ? capabilities.get(route.capability)
        : capabilities[route.capability];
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
          message: normalizedMessage,
          context,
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
