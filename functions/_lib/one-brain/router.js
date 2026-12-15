import { ONE_BRAIN_CAPABILITIES } from "./contracts.js";

const INTENT_ROUTES = Object.freeze({
  question: "conversation",
  continuation: "conversation",
  confirmation: "conversation",
  rejection: "conversation",
  suggestion: "conversation",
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

/** Refines broad V3 intent only when the request contains explicit phrases. */
export function resolveOneBrainCapability(understanding) {
  const intent = understanding?.primary_intent;
  const text = typeof understanding?.original_input === "string"
    ? understanding.original_input.normalize("NFC").toLocaleLowerCase()
    : "";

  if (["creation", "modification", "technical", "troubleshooting"].includes(intent)) {
    if (hasAny(text, [
      /\b(generate|create|make|edit|draw|design)\s+(?:(?:me|us)\s+)?(?:an?\s+)?(?:[\w-]+\s+){0,3}(image|picture|photo|illustration|poster|logo)\b/,
      /\b(gumawa|igawa)\s+(?:ka\s+)?(?:ng\s+)?(?:[\w-]+\s+){0,3}(larawan|imahe|poster|logo)\b/,
      /\b(gawan)\s+mo\s+(?:ako\s+)?(?:ng\s+)?(?:[\w-]+\s+){0,3}(larawan|imahe|image|picture|poster|logo)\b/,
      /\b(draw|paint|illustrate)\s+(?:(?:me|us)\s+)?(?:a\s+|an\s+|the\s+)?(?:[\w-]+\s+){0,3}(dragon|cat|dog|person|character|portrait|landscape|city|house|robot|spaceship|creature|mascot|logo|scene|planet|castle|ship|vehicle)\b/,
      /\b(iguhit|ipinta)\s+(?:mo\s+)?(?:ang\s+)?(?:[\w-]+\s+){0,2}(dragon|pusa|aso|tao|karakter|larawan|tanawin|lungsod|bahay|robot|nilalang|planeta|kastilyo)\b/
    ])) return "image_generation";

    if (hasAny(text, [
      /\b(create|generate|make|edit|produce)\s+(?:(?:me|us)\s+)?(?:a\s+)?([\w-]+\s+){0,3}(video|film|movie|animation|clip)\b/,
      /\b(gumawa|gawan)\s+(?:mo\s+)?(?:ako\s+)?(?:ng\s+)?([\w-]+\s+){0,2}(video|pelikula|animation)\b/
    ])) return "video_generation";

    if (hasAny(text, [
      /\b(write|generate|create|debug|review|build)\s+(some\s+|the\s+|a\s+)?(code|program|script|website|app)\b/,
      /\b(gumawa|sumulat|ayusin)\s+(ka\s+)?(ng\s+)?(code|programa|website|app)\b/,
      /\b(write|generate|create)\s+(javascript|typescript|python|html|css|react|api)\b/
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

  return Object.freeze({ capability, needsClarification: false, reason: null });
}
