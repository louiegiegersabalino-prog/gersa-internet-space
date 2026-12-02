import { z } from "zod";

/**
 * GERSA INPUT UNDERSTANDING ENGINE v2.0
 * Structured Understanding Object v2.0
 *
 * DESIGN FOUNDATION:
 * - Understands message type, user goal, multiple intent signals,
 *   explicit requirements, and caller-supplied conversation context.
 * - Does NOT retrieve memory, call AI providers, make decisions,
 *   or execute consequential actions.
 * - Central Core remains responsible for orchestration and authorization.
 */

export const PrimaryIntentEnum = z.enum([
  "question", "memory", "research", "planning", "creative",
  "technical", "advice", "future_tech", "project", "system",
  "clarification", "chat",
]);

export const SecondaryIntentEnum = z.enum([
  "factual", "explanatory", "comparison", "definition", "current_status",
  "store", "recall", "update", "delete", "search", "summarize_memory",
  "deep_research", "literature_review", "competitive_analysis",
  "trend_analysis", "fact_checking", "roadmap", "action_plan",
  "resource_planning", "risk_assessment", "timeline_creation",
  "ideation", "writing", "design_concept", "brainstorming",
  "worldbuilding", "code_generation", "code_review", "architecture_design",
  "debugging", "sql_database", "system_design", "recommendation",
  "pros_cons", "decision_support", "risk_vs_reward", "prioritization",
  "feasibility_study", "concept_development", "technology_roadmap",
  "speculative_design", "research_to_prototype",
]);

export const MessageTypeEnum = z.enum([
  "question",
  "instruction",
  "request",
  "correction",
  "feedback",
  "memory_request",
  "follow_up",
  "confirmation",
  "statement",
  "unknown",
]);

export const EntityTypeEnum = z.enum([
  "person", "organization", "project", "technology", "concept",
  "location", "time", "document", "task", "metric", "event",
  "product", "problem", "solution",
]);

export const ContextReferenceSchema = z.object({
  source: z.enum(["conversation", "project", "user_provided", "memory"]),
  reference_id: z.string().optional(),
  summary: z.string().min(1),
  relevance: z.number().min(0).max(1),
});

export const EntitySchema = z.object({
  entity_id: z.string().uuid(),
  type: EntityTypeEnum,
  name: z.string().min(1),
  normalized_name: z.string().min(1),
  mention_text: z.string().optional(),
  start: z.number().int().nonnegative().optional(),
  end: z.number().int().nonnegative().optional(),
  confidence: z.number().min(0).max(1),
  source: z.enum(["user_input", "inferred", "provided_context"]),
  needs_verification: z.boolean().default(false),
});

export const IntentCandidateSchema = z.object({
  intent: PrimaryIntentEnum,
  matched_signals: z.array(z.string()),
  heuristic_score: z.number().min(0).max(1),
});

export const StructuredUnderstandingObjectSchema = z.object({
  input_id: z.string().uuid(),
  version: z.literal("2.0"),
  modality: z.array(z.enum(["text", "image", "document", "audio", "video"])).min(1),

  raw_content_summary: z.string(),
  extracted_text: z.string(),

  message_type: MessageTypeEnum,
  primary_intent: PrimaryIntentEnum,
  secondary_intents: z.array(SecondaryIntentEnum),
  intent_candidates: z.array(IntentCandidateSchema),
  intent_confidence: z.number().min(0).max(1),

  user_goal: z.string().nullable(),
  entities: z.array(EntitySchema),
  key_requirements: z.array(z.string()),
  constraints: z.array(z.string()),

  language: z.object({
    detected_language: z.string(),
    detected_languages: z.array(z.string()),
    input_language_mode: z.enum(["single", "mixed", "unknown"]),
    preferred_response_language: z.string(),
    language_confidence: z.number().min(0).max(1),
  }),

  context: z.object({
    supplied_context_count: z.number().int().nonnegative(),
    relevant_context: z.array(ContextReferenceSchema),
    unresolved_references: z.array(z.string()),
    context_confidence: z.number().min(0).max(1),
  }),

  needs_user_clarification: z.boolean(),
  clarification_questions: z.array(z.string()),
  ambiguities: z.array(z.string()),

  recommended_next_modules: z.array(z.string()),
  routing_reason: z.string(),

  quality_notes: z.array(z.string()),
  processing_time_ms: z.number().int().nonnegative(),
});

export type StructuredUnderstandingObject =
  z.infer<typeof StructuredUnderstandingObjectSchema>;

export interface InputContext {
  /** Context must be supplied by the caller; this engine does not fetch memory. */
  recentConversationSummary?: string;
  activeProject?: string;
  references?: Array<{
    source: "conversation" | "project" | "user_provided" | "memory";
    reference_id?: string;
    summary: string;
    relevance?: number;
  }>;
}

export interface InputProcessOptions {
  preferredResponseLanguage?: string;
  context?: InputContext;
}

type IntentRule = {
  intent: z.infer<typeof PrimaryIntentEnum>;
  patterns: RegExp[];
  secondary: z.infer<typeof SecondaryIntentEnum>[];
  modules: string[];
  weight: number;
};

const INTENT_RULES: IntentRule[] = [
  {
    intent: "memory",
    patterns: [/tandaan|remember|save this|store this|alalahanin|i-save/i],
    secondary: ["store"],
    modules: ["Memory System", "Truth System"],
    weight: 1,
  },
  {
    intent: "memory",
    patterns: [/ano ang sinabi ko|what did i say|hanapin sa memory|recall|balikan natin/i],
    secondary: ["recall", "search"],
    modules: ["Memory System"],
    weight: 0.98,
  },
  {
    intent: "research",
    patterns: [/research|magsaliksik|mag-research|compare|i-compare|ikumpara|fact.?check|literature review/i],
    secondary: ["deep_research", "fact_checking"],
    modules: ["Research Engine", "Truth System"],
    weight: 0.95,
  },
  {
    intent: "planning",
    patterns: [/roadmap|plano|plan|strategy|timeline|sunod na step|next steps/i],
    secondary: ["roadmap", "action_plan"],
    modules: ["Planning System", "Advisor System"],
    weight: 0.94,
  },
  {
    intent: "technical",
    patterns: [/code|typescript|javascript|sql|database|function|implement|debug|error|api|architecture/i],
    secondary: ["system_design", "code_generation"],
    modules: ["Reasoning Engine", "Planning System"],
    weight: 0.96,
  },
  {
    intent: "creative",
    patterns: [/gumawa ng script|write|draft|story|design|brainstorm|idea|ideya|concept/i],
    secondary: ["writing", "ideation"],
    modules: ["Creative Intelligence"],
    weight: 0.9,
  },
  {
    intent: "future_tech",
    patterns: [/future technology|future tech|possible ba|feasible|what if|prototype|imbento|invention/i],
    secondary: ["feasibility_study", "concept_development"],
    modules: ["Research Engine", "Advisor System", "Planning System"],
    weight: 0.92,
  },
  {
    intent: "advice",
    patterns: [/recommend|suggest|payo|ano ang mas maganda|should i|pros and cons/i],
    secondary: ["recommendation", "decision_support"],
    modules: ["Advisor System", "Reasoning Engine"],
    weight: 0.88,
  },
  {
    intent: "question",
    patterns: [/^(ano|bakit|paano|saan|kailan|what|why|how|where|when)\b|explain|ipaliwanag|define/i],
    secondary: ["explanatory"],
    modules: ["Reasoning Engine", "Truth System"],
    weight: 0.82,
  },
  {
    intent: "project",
    patterns: [/project|proyekto|status ng|progress ng|ituloy ang project/i],
    secondary: ["current_status"],
    modules: ["Memory System", "Planning System"],
    weight: 0.85,
  },
  {
    intent: "system",
    patterns: [/system architecture|central core|one brain|security policy|system rule/i],
    secondary: ["system_design"],
    modules: ["Reasoning Engine", "Security System"],
    weight: 0.9,
  },
];

function makeUuid(): string {
  if (typeof globalThis.crypto?.randomUUID !== "function") {
    throw new Error(
      "GERSA Input Engine requires crypto.randomUUID() in this runtime."
    );
  }
  return globalThis.crypto.randomUUID();
}

function detectLanguage(text: string, preferred?: string) {
  const lower = text.toLowerCase();
  const filipinoSignals =
    (lower.match(/\b(ako|ikaw|natin|tayo|ito|iyan|ano|paano|saan|bakit|gawin|gumawa|tandaan|gusto|hindi|oo|sige|ituloy|natin)\b/g) ?? []).length;
  const englishSignals =
    (lower.match(/\b(the|this|that|what|how|why|where|please|make|create|remember|continue|build|review|system|engine)\b/g) ?? []).length;

  let detected = "und";
  let languages = ["und"];
  let mode: "single" | "mixed" | "unknown" = "unknown";
  let confidence = 0.35;

  if (filipinoSignals > 0 && englishSignals > 0) {
    detected = "fil";
    languages = ["fil", "en"];
    mode = "mixed";
    confidence = 0.65;
  } else if (filipinoSignals > 0) {
    detected = "fil";
    languages = ["fil"];
    mode = "single";
    confidence = 0.65;
  } else if (englishSignals > 0) {
    detected = "en";
    languages = ["en"];
    mode = "single";
    confidence = 0.65;
  }

  return {
    detected_language: detected,
    detected_languages: languages,
    input_language_mode: mode,
    preferred_response_language: preferred ?? (detected === "und" ? "en" : detected),
    language_confidence: confidence,
  };
}

function detectMessageType(text: string): z.infer<typeof MessageTypeEnum> {
  const t = text.trim().toLowerCase();

  if (/^(sige|oo|yes|okay|ok|go ahead|tuloy|ituloy|continue| gawin na natin)[.! ]*$/.test(t)) {
    return "confirmation";
  }
  if (/^(hindi|not that|mali|correction|ang ibig kong sabihin|i mean)\b/.test(t)) {
    return "correction";
  }
  if (/^(tandaan|remember|save this|i-save|itago sa memory)\b/.test(t)) {
    return "memory_request";
  }
  if (/\b(feedback|suggestion|mas maganda kung|dapat|mali ang|hindi tama)\b/.test(t)) {
    return "feedback";
  }
  if (/^(ituloy|continue|next|sunod|yung|iyon|ito|gawin na natin|sige)\b/.test(t)) {
    return "follow_up";
  }
  if (/\?$/.test(t) || /^(ano|bakit|paano|saan|kailan|what|why|how|where|when)\b/.test(t)) {
    return "question";
  }
  if (/^(gawin|gumawa|create|build|implement|write|draft|prepare|show|list|mag-list)\b/.test(t)) {
    return "instruction";
  }
  if (/\b(paki|please|gusto kong|i want you to|can you)\b/.test(t)) {
    return "request";
  }
  return "statement";
}

export class InputUnderstandingEngine {
  async process(
    input: string,
    options: InputProcessOptions = {}
  ): Promise<StructuredUnderstandingObject> {
    const startedAt = Date.now();
    const text = input.trim();

    if (!text) {
      throw new Error("Input cannot be empty.");
    }
    if (text.length > 10000) {
      throw new Error("Input exceeds the 10,000 character limit.");
    }

    const lower = text.toLowerCase();
    const messageType = detectMessageType(text);
    const language = detectLanguage(text, options.preferredResponseLanguage);

    const candidates: Array<{
      intent: z.infer<typeof PrimaryIntentEnum>;
      matched_signals: string[];
      heuristic_score: number;
    }> = [];

    const matchedRules = INTENT_RULES.map(rule => {
      const signals = rule.patterns
        .filter(pattern => pattern.test(text))
        .map(pattern => pattern.source);
      return { rule, signals };
    }).filter(item => item.signals.length > 0);

    for (const item of matchedRules) {
      const existing = candidates.find(c => c.intent === item.rule.intent);
      if (existing) {
        existing.matched_signals.push(...item.signals);
        existing.heuristic_score = Math.max(existing.heuristic_score, item.rule.weight);
      } else {
        candidates.push({
          intent: item.rule.intent,
          matched_signals: item.signals,
          heuristic_score: item.rule.weight,
        });
      }
    }

    candidates.sort((a, b) => b.heuristic_score - a.heuristic_score);

    const primaryIntent =
      candidates[0]?.intent ??
      (messageType === "question" ? "question" : "chat");

    const secondaryIntents = [
      ...new Set(matchedRules.flatMap(item => item.rule.secondary)),
    ];

    const modules = [
      ...new Set(matchedRules.flatMap(item => item.rule.modules)),
    ];

    const context = options.context ?? {};
    const contextReferences = (context.references ?? [])
      .filter(ref => ref.summary.trim().length > 0)
      .map(ref => ({
        source: ref.source,
        reference_id: ref.reference_id,
        summary: ref.summary,
        relevance: ref.relevance ?? 0.5,
      }));

    if (context.recentConversationSummary?.trim()) {
      contextReferences.push({
        source: "conversation",
        summary: context.recentConversationSummary.trim(),
        relevance: 0.75,
      });
    }

    if (context.activeProject?.trim()) {
      contextReferences.push({
        source: "project",
        summary: `Active project: ${context.activeProject.trim()}`,
        relevance: 0.8,
      });
    }

    const hasFollowUpSignal =
      /^(sige|ituloy|continue|next|yung|iyon|ito|gawin na natin|same|that one)\b/i.test(text);

    const unresolvedReferences =
      hasFollowUpSignal && contextReferences.length === 0
        ? ["The message appears to refer to prior context, but no context was supplied."]
        : [];

    const ambiguities = [...unresolvedReferences];
    const clarificationQuestions: string[] = [];

    if (unresolvedReferences.length > 0) {
      clarificationQuestions.push(
        "Aling naunang topic o task ang gusto mong ituloy?"
      );
    }

    // Do not ask for clarification merely because a heuristic score is low.
    const needsClarification = clarificationQuestions.length > 0;

    const requirements: string[] = [];
    if (/tagalog|filipino/i.test(text)) requirements.push("Response language: Filipino/Tagalog");
    if (/step.?by.?step|isa-isa|hakbang/i.test(text)) requirements.push("Explain or execute step by step");
    if (/free|₱0|zero.?cost/i.test(text)) requirements.push("Prefer free or zero-cost options");
    if (/copy.?paste|kopyahin/i.test(text)) requirements.push("Provide copy-paste-ready output");

    const constraints: string[] = [];
    if (/huwag.*(burahin|delete)|do not.*delete/i.test(text)) constraints.push("Do not delete existing work");
    if (/huwag.*(i-deploy|deploy)|do not deploy/i.test(text)) constraints.push("Do not deploy without further instruction");

    const goal = hasFollowUpSignal
      ? "Continue the relevant prior task or discussion."
      : text;

    const entityMatches: Array<{
      type: z.infer<typeof EntityTypeEnum>;
      name: string;
    }> = [];

    if (/\bgersa\b/i.test(text)) {
      entityMatches.push({ type: "project", name: "GERSA" });
    }
    for (const tech of ["Gemini", "OpenAI", "Claude", "Groq", "Supabase", "Cloudflare", "TypeScript", "React", "pgvector"]) {
      if (new RegExp(`\\b${tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) {
        entityMatches.push({ type: "technology", name: tech });
      }
    }

    const entities = entityMatches.map(entity => {
      const start = lower.indexOf(entity.name.toLowerCase());
      return {
        entity_id: makeUuid(),
        type: entity.type,
        name: entity.name,
        normalized_name: entity.name.toLowerCase().replace(/\s+/g, "-"),
        mention_text: text.slice(start, start + entity.name.length),
        start,
        end: start + entity.name.length,
        confidence: 0.9,
        source: "user_input" as const,
        needs_verification: false,
      };
    });

    const intentConfidence = candidates[0]?.heuristic_score ?? 0.55;
    const result: StructuredUnderstandingObject = {
      input_id: makeUuid(),
      version: "2.0",
      modality: ["text"],
      raw_content_summary: text.slice(0, 160),
      extracted_text: text,
      message_type: messageType,
      primary_intent: primaryIntent,
      secondary_intents: secondaryIntents,
      intent_candidates: candidates,
      intent_confidence: intentConfidence,
      user_goal: goal,
      entities,
      key_requirements: requirements,
      constraints,
      language,
      context: {
        supplied_context_count: contextReferences.length,
        relevant_context: contextReferences,
        unresolved_references: unresolvedReferences,
        context_confidence: contextReferences.length > 0 ? 0.7 : 0,
      },
      needs_user_clarification: needsClarification,
      clarification_questions: clarificationQuestions,
      ambiguities,
      recommended_next_modules: modules,
      routing_reason: candidates.length > 1
        ? "Multiple intent signals detected; Central Core should coordinate the relevant modules."
        : `Primary intent detected as '${primaryIntent}' using rule-based signals.`,
      quality_notes: [
        "Intent scores are heuristic indicators, not calibrated probabilities.",
        "Language detection is lightweight and may be uncertain for short or mixed-language input.",
        "Context is caller-supplied; this engine does not independently retrieve user memory.",
        "Recommended modules are suggestions only; Central Core owns routing and authorization.",
      ],
      processing_time_ms: Date.now() - startedAt,
    };

    return StructuredUnderstandingObjectSchema.parse(result);
  }
}
