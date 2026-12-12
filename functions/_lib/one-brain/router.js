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

function hasAny(text, patterns) {
  return patterns.some((pattern) => pattern.test(text));
}

/**
 * Refines broad V3 intent only when the original request contains an explicit,
 * bounded capability phrase. This remains conservative: unsupported media
 * capabilities are routed to their own unavailable registry slots.
 */
export function resolveOneBrainCapability(understanding) {
  const intent = understanding?.primary_intent;
  const text = typeof understanding?.original_input === "string"
    ? understanding.original_input.normalize("NFC").toLocaleLowerCase()
    : "";

  if (["creation", "modification", "technical", "troubleshooting"].includes(intent)) {
    if (hasAny(text, [
      /\b(image|picture|photo|illustration|poster|logo)\b/,
      /\b(generate|create|make|edit)\s+(an?\s+)?(image|picture|photo|illustration|poster|logo)\b/,
      /\b(gumawa|igawa)\s+(ka\s+)?(ng\s+)?(larawan|imahe|poster|logo)\b/,
      /\b(gumawa|iguhit)\s+(ka\s+)?(ng\s+)?(drawing|drawing\s+art)\b/
    ])) return "image_generation";

    if (hasAny(text, [
      /\b(video|film|movie|animation|clip)\b/,
      /\b(generate|create|make|edit)\s+(a\s+)?(video|film|movie|animation|clip)\b/,
      /\b(gumawa|gawan)\s+(mo\s+)?(ako\s+)?(ng\s+)?(video|pelikula|animation)\b/
    ])) return "video_generation";

    if (hasAny(text, [
      /\b(write|generate|create|debug|review)\s+(some\s+|the\s+)?(code|program|script)\b/,
      /\b(code|coding|programming|javascript|typescript|python|html|css|react|api)\b/,
      /\b(gumawa|sumulat|ayusin)\s+(ka\s+)?(ng\s+)?(code|programa|website|app)\b/
    ])) return "code_generation";

    if (hasAny(text, [
      /\b(sketch|wireframe)\b/,
      /\b(gumawa|iguhit)\s+(ka\s+)?(ng\s+)?(sketch|wireframe)\b/
    ])) return "sketching";

    if (hasAny(text, [
      /\b(draw|drawing|paint|painting|illustrate)\b/,
      /\b(iguhit|iguhit mo|ipinta|pintahan)\b/
    ])) return "drawing";

    if (hasAny(text, [
      /\b(lettering|calligraphy|typography)\b/,
      /\b(gumawa|design)\s+(ka\s+)?(ng\s+)?(lettering|calligraphy)\b/
    ])) return "lettering";
  }

  return INTENT_ROUTES[intent] ?? null;
}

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

  const capability = resolveOneBrainCapability(understanding);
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
