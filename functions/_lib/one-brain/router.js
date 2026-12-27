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
  drama_creation: "drama_generation",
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

function isIncompleteImageRequest(text) {
  const value = typeof text === "string" ? text.normalize("NFC").trim() : "";
  return [
    /^(?:please\s+)?(?:generate|create|make)\s+(?:an?\s+)?(?:image|picture|photo)\s*(?::|[-–—])?\s*(?:gawan)?[.!?]*$/iu,
    /^gawan\s+mo\s+(?:ako\s+)?(?:ng\s+)?(?:larawan|imahe|image|picture)\s*[.!?]*$/iu,
    /^(?:gumawa|igawa)\s+(?:ka\s+)?(?:ng\s+)?(?:larawan|imahe|image|picture)\s*[.!?]*$/iu
  ].some((pattern) => pattern.test(value));
}

/** Refines broad V3 intent only when the request contains explicit phrases. */
export function resolveOneBrainCapability(understanding) {
  const intent = understanding?.primary_intent;
  const text = typeof understanding?.original_input === "string"
    ? understanding.original_input.normalize("NFC").toLocaleLowerCase()
    : "";

  // Recognize explicit modalities that are catalogued but not connected.
  // Return their real capability IDs so the core reports capability_unavailable
  // instead of silently treating the request as generic text work.
  if (hasAny(text, [
    /\b(generate|create|make|compose|record|produce)\s+(?:me\s+)?(?:an?\s+)?(?:audio|music|song|voice|sound|podcast|soundtrack)\b/,
    /\b(gumawa|bumuo|lumikha)\s+(?:ka\s+)?(?:ng\s+)?(?:audio|musika|kanta|boses|tunog|podcast)\b/
  ])) return "audio";

  if (hasAny(text, [
    /\b(create|generate|make|export|produce)\s+(?:me\s+)?(?:a\s+)?(?:pdf|docx|document|spreadsheet|presentation|powerpoint|report file)\b/,
    /\b(gumawa|i-export|ihanda)\s+(?:mo\s+)?(?:ako\s+)?(?:ng\s+)?(?:pdf|dokumento|document|spreadsheet|presentation|presentasyon)\b/
  ])) return "document_creation";

  if (hasAny(text, [
    /\b(create|design|model|generate|build)\s+(?:a\s+)?(?:3d|three[- ]dimensional)\b/,
    /\b(gumawa|magdisenyo)\s+(?:ka\s+)?(?:ng\s+)?(?:3d|three[- ]dimensional)\b/
  ])) return "three_d_design";

  if (hasAny(text, [
    /\b(automate|run an automation|set up an automated workflow|connect my apps)\b/,
    /\b(i-automate|i-automatik|awtomatikong patakbuhin)\b/
  ])) return "automation";

  if (["creation", "modification", "technical", "troubleshooting"].includes(intent)) {
    // Keep explicit drawing requests distinct from generic image generation.
    if (hasAny(text, [
      /\b(draw|drawing|paint|painting|illustrate)\b/,
      /\b(iguhit|iguhit mo|ipinta|pintahan)\b/
    ])) return "drawing";

    // Explicit sketch requests take priority over a visual subject mentioned
    // later in the same phrase (for example, "make a sketch of a house").
    if (hasAny(text, [
      /\b(sketch|wireframe)\b/,
      /\b(gumawa|iguhit)\s+(ka\s+)?(ng\s+)?(sketch|wireframe)\b/
    ])) return "sketching";

    // Natural-language requests often name the visual subject without saying
    // "image" (for example, "make me an angry dragon"). Keep this list
    // deliberately visual so ordinary writing/planning requests stay text.
    if (hasAny(text, [
      /\b(create|generate|make|design)\s+(?:(?:me|us)\s+)?(?:an?\s+)?(?:[\p{L}\p{N}-]+\s+){0,4}(dragon|monster|creature|character|mascot|avatar|portrait|cat|dog|puppy|kitten|horse|bird|fish|tiger|lion|wolf|robot|spaceship|castle|house|car|landscape|city|planet|pusa|aso|kabayo|ibon|isda|tigre|leon|lobo|bahay|sasakyan|tanawin|lungsod|planeta|kastilyo)\b/iu,
      /\b(gawan|gumawa|igawa)\s+(?:mo\s+)?(?:ako\s+)?(?:ng\s+)?(?:[\p{L}\p{N}-]+\s+){0,4}(dragon|monster|halimaw|nilalang|karakter|character|mascot|avatar|pusa|aso|tuta|kuting|kabayo|ibon|isda|tigre|leon|lobo|robot|bahay|kotse|tanawin|lungsod|planeta|kastilyo)\b/iu
    ])) return "image_generation";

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

  if (isIncompleteImageRequest(understanding.original_input)) {
    return Object.freeze({
      capability: null,
      needsClarification: true,
      reason: "Please describe the subject or scene for the image before generating it."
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
