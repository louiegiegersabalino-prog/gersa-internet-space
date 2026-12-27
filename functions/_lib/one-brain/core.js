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

  /**
   * Prepare a request without executing its capability handler.
   * This lets the API apply the correct quota/policy before provider work.
   */
  async function prepare({ message, context = null, authorization = null } = {}) {
    const normalizedMessage = validateOneBrainMessage(message);
    const understanding = await understand(normalizedMessage, context ?? {});

    if (!understanding || typeof understanding !== "object") {
      throw new TypeError("Input Understanding returned an invalid result.");
    }

    const route = routeOneBrainIntent(understanding);
    if (route.needsClarification) {
      return Object.freeze({
        kind: "result",
        result: createOneBrainResult({
          status: "needs_clarification",
          understanding,
          reason: route.reason
        })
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
      return Object.freeze({
        kind: "result",
        result: createOneBrainResult({
          status: "capability_unavailable",
          capability: route.capability,
          understanding,
          plan,
          reason: "The required capability is not connected yet."
        })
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
      return Object.freeze({
        kind: "result",
        result: createOneBrainResult({
          status: "pending_approval",
          capability: route.capability,
          understanding,
          plan,
          reason: "Human approval is required before this capability can execute."
        })
      });
    }

    let executed = false;
    return Object.freeze({
      kind: "prepared",
      capability: route.capability,
      async execute() {
        if (executed) {
          throw new Error("A prepared One Brain request can only be executed once.");
        }
        executed = true;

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

  return Object.freeze({
    prepare,
    async process(input = {}) {
      const prepared = await prepare(input);
      if (prepared.kind === "result") return prepared.result;
      return prepared.execute();
    }
  });
}
