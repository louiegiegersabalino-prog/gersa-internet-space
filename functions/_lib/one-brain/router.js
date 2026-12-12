import { ONE_BRAIN_CAPABILITIES } from "./contracts.js";

const INTENT_ROUTES = Object.freeze({
  question: "conversation",
  explanation: "conversation",
  assistance: "conversation",
  request: "conversation",
  research: "research",
  planning: "planning",
  creation: "creative",
  modification: "creative",
  technical: "technical",
  troubleshooting: "technical",
  analysis: "analysis",
  comparison: "analysis",
  decision_support: "decision_support",
  system: "system"
});

/**
 * Routes only from the structured Input Understanding result.
 * It deliberately does not guess image/video/code intent from raw text.
 * A later capability resolver can refine broad intents using validated
 * multimodal/context signals without changing the One Brain contract.
 */
export function routeOneBrainIntent(understanding) {
  if (!understanding || typeof understanding !== "object") {
    throw new TypeError("A structured understanding result is required.");
  }

  if (understanding.needs_user_clarification === true ||
      understanding.clarification?.required === true) {
    return Object.freeze({
      capability: null,
      needsClarification: true,
      reason: "The request needs clarification before routing."
    });
  }

  const intent = understanding.primary_intent;
  const capability = INTENT_ROUTES[intent];

  if (!capability || !ONE_BRAIN_CAPABILITIES.includes(capability)) {
    return Object.freeze({
      capability: null,
      needsClarification: true,
      reason: "The request intent is not sufficiently understood."
    });
  }

  return Object.freeze({
    capability,
    needsClarification: false,
    reason: null
  });
}
