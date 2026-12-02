
import { z } from "zod";

// ======================================================
// GERSA INPUT UNDERSTANDING ENGINE v1.0
// Structured Understanding Object v1.3
//
// Current scope: Text input processing
// Design: Modular, typed, Zod-validated
// Not yet connected to GERSA Central Core.
// ======================================================


// ======================================================
// 1. PRIMARY INTENTS
// ======================================================

export const PrimaryIntentEnum = z.enum([
  "question",
  "memory",
  "research",
  "planning",
  "creative",
  "technical",
  "advice",
  "future_tech",
  "project",
  "system",
  "clarification",
  "chat",
]);

export type PrimaryIntent = z.infer<typeof PrimaryIntentEnum>;


// ======================================================
// 2. SECONDARY INTENTS
// ======================================================

export const SecondaryIntentEnum = z.enum([
  // Question
  "factual",
  "explanatory",
  "comparison",
  "definition",
  "current_status",

  // Memory
  "store",
  "recall",
  "update",
  "delete",
  "search",
  "summarize_memory",

  // Research
  "deep_research",
  "literature_review",
  "competitive_analysis",
  "trend_analysis",
  "fact_checking",

  // Planning
  "roadmap",
  "action_plan",
  "resource_planning",
  "risk_assessment",
  "timeline_creation",

  // Creative
  "ideation",
  "writing",
  "design_concept",
  "brainstorming",
  "worldbuilding",

  // Technical
  "code_generation",
  "code_review",
  "architecture_design",
  "debugging",
  "sql_database",
  "system_design",

  // Advice
  "recommendation",
  "pros_cons",
  "decision_support",
  "risk_vs_reward",
  "prioritization",

  // Future technology
  "feasibility_study",
  "concept_development",
  "technology_roadmap",
  "speculative_design",
  "research_to_prototype",

  // Project
  "project_status",
  "project_management",
  "file_operation",

  // System
  "settings_change",
  "system_command",

  // Clarification
  "follow_up",
  "rephrase",
  "disambiguation",

  // Chat
  "greeting",
  "thanks",
  "general_conversation",
]);

export type SecondaryIntent = z.infer<typeof SecondaryIntentEnum>;


// ======================================================
// 3. ENTITY TYPES
// ======================================================

export const EntityTypeEnum = z.enum([
  "person",
  "organization",
  "project",
  "technology",
  "concept",
  "location",
  "time",
  "document",
  "task",
  "metric",
  "event",
  "product",
  "problem",
  "solution",
]);

export type EntityType = z.infer<typeof EntityTypeEnum>;


// ======================================================
// 4. COMMON VALIDATION SCHEMAS
// ======================================================

export const ConfidenceSchema = z.number().min(0).max(1);

export const MentionSchema = z.object({
  text: z.string().min(1),
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
}).refine(
  (mention) => mention.end >= mention.start,
  { message: "Mention end must be greater than or equal to start." }
);

export const EntityMetadataSchema = z.object({
  is_new: z.boolean().default(false),
  needs_verification: z.boolean().default(true),
  memory_candidate: z.boolean().default(false),
});


// ======================================================
// 5. BASE ENTITY SCHEMA
// ======================================================

export const BaseEntitySchema = z.object({
  entity_id: z.string().min(1),

  type: EntityTypeEnum,

  subtype: z.string().optional(),

  name: z.string().min(1),

  normalized_name: z.string().min(1),

  value: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
  ]).optional(),

  attributes: z.record(z.unknown()).default({}),

  mentions: z.array(MentionSchema).default([]),

  confidence: ConfidenceSchema,

  source: z.enum([
    "user_input",
    "extracted",
    "inferred",
    "memory",
  ]).default("user_input"),

  linked_entities: z.array(z.string()).default([]),

  metadata: EntityMetadataSchema.default({}),
});

export type BaseEntity = z.infer<typeof BaseEntitySchema>;


// ======================================================
// 6. LANGUAGE INTELLIGENCE v1.0
// ======================================================

export const LanguageModeEnum = z.enum([
  "single",
  "mixed",
  "unknown",
]);

export const LanguageMetadataSchema = z.object({
  detected_language: z.string().default("und"),

  detected_languages: z.array(z.string()).default(["und"]),

  input_language_mode: LanguageModeEnum.default("unknown"),

  preferred_response_language: z.string().default("en"),

  response_language_mode: z.enum([
    "automatic",
    "user_preference",
  ]).default("automatic"),

  language_confidence: ConfidenceSchema.default(0),

  translation_required: z.boolean().default(false),

  translation_performed: z.boolean().default(false),

  translation_metadata: z.unknown().nullable().default(null),
});

export type LanguageMetadata = z.infer<typeof LanguageMetadataSchema>;


// ======================================================
// 7. LANGUAGE DETECTOR
// ======================================================

const FILIPINO_WORDS = new Set([
  "ako", "ikaw", "siya", "kami", "tayo", "sila",
  "ito", "iyan", "iyon", "ang", "ng", "sa",
  "at", "na", "ay", "mga", "ko", "mo", "niya",
  "natin", "namin", "nila", "gusto", "gustong",
  "tandaan", "alalahanin", "salamat", "paano",
  "bakit", "saan", "kailan", "sino", "ano",
  "oo", "hindi", "huwag", "gumawa", "gawin",
  "natin", "para", "kapag", "dahil", "pero",
  "kung", "may", "wala", "ito", "aking",
  "iyong", "ating", "aking", "mas", "maganda",
  "simulan", "tulungan", "pakiusap",
]);

const ENGLISH_WORDS = new Set([
  "the", "this", "that", "these", "those",
  "you", "your", "yours", "we", "they",
  "is", "are", "was", "were", "am",
  "have", "has", "had", "do", "does",
  "what", "when", "where", "why", "who",
  "how", "which", "please", "want", "need",
  "remember", "create", "make", "build",
  "help", "thanks", "hello", "good",
  "should", "could", "would", "can",
  "will", "with", "from", "about",
  "research", "plan", "project",
]);


// ======================================================
// 8. INTENT CLASSIFICATION RESULT
// ======================================================

export interface IntentClassification {
  primary: PrimaryIntent;
  secondary: SecondaryIntent[];
  confidence: number;
  nextModules: string[];
}


// ======================================================
// 9. SUO SCHEMA v1.3
// ======================================================

export const ModalityEnum = z.enum([
  "text",
  "image",
  "document",
  "audio",
  "video",
]);

export const RecommendedModuleEnum = z.enum([
  "Memory System",
  "Truth System",
  "Learning System",
  "Reasoning Engine",
  "Research Engine",
  "Advisor System",
  "Planning System",
  "Creative Intelligence",
]);

export const StructuredUnderstandingObjectSchema = z.object({
  input_id: z.string().uuid(),

  modality: z.array(ModalityEnum).min(1),

  raw_content_summary: z.string().optional(),

  extracted_text: z.string().optional(),

  detected_language: z.string().default("und"),

  language: LanguageMetadataSchema.default({}),

  primary_intent: PrimaryIntentEnum,

  secondary_intents: z.array(SecondaryIntentEnum).default([]),

  intent_confidence: ConfidenceSchema,

  entities: z.array(BaseEntitySchema).default([]),

  key_requirements: z.array(z.string()).default([]),

  ambiguities: z.array(z.string()).default([]),

  completeness_score: ConfidenceSchema.optional(),

  needs_user_clarification: z.boolean().default(false),

  clarification_questions: z.array(z.string()).default([]),

  safety_flags: z.array(z.string()).default([]),

  quality_notes: z.array(z.string()).default([]),

  context_used: z.array(z.string()).default([]),

  recommended_next_modules: z.array(RecommendedModuleEnum).default([]),

  routing_reason: z.string().optional(),

  confidence: ConfidenceSchema,

  processing_time_ms: z.number().int().nonnegative().optional(),

  created_at: z.string().datetime().optional(),

  version: z.literal("1.3").default("1.3"),
}).superRefine((data, context) => {
  if (
    data.needs_user_clarification &&
    data.clarification_questions.length === 0
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Clarification questions are required when clarification is needed.",
      path: ["clarification_questions"],
    });
  }

  if (data.extracted_text !== undefined) {
    for (let i = 0; i < data.entities.length; i++) {
      for (let j = 0; j < data.entities[i].mentions.length; j++) {
        const mention = data.entities[i].mentions[j];

        if (mention.end > data.extracted_text.length) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Entity mention position exceeds extracted text length.",
            path: ["entities", i, "mentions", j],
          });
        }
      }
    }
  }
});

export type StructuredUnderstandingObject =
  z.infer<typeof StructuredUnderstandingObjectSchema>;


// ======================================================
// 10. PROCESS OPTIONS
// ======================================================

export interface InputProcessOptions {
  preferredResponseLanguage?: string;
}


// ======================================================
// 11. INPUT UNDERSTANDING ENGINE
// ======================================================

export class InputUnderstandingEngine {

  // ----------------------------------------------------
  // 11.1 LANGUAGE DETECTION
  // ----------------------------------------------------

  detectLanguage(
    text: string,
    preferredResponseLanguage?: string
  ): LanguageMetadata {

    const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];

    let filipinoCount = 0;
    let englishCount = 0;

    for (const word of words) {
      if (FILIPINO_WORDS.has(word)) {
        filipinoCount++;
      }

      if (ENGLISH_WORDS.has(word)) {
        englishCount++;
      }
    }

    const totalRecognized = filipinoCount + englishCount;

    let detectedLanguage = "und";
    let detectedLanguages = ["und"];
    let inputLanguageMode: "single" | "mixed" | "unknown" = "unknown";
    let languageConfidence = 0.35;

    if (totalRecognized > 0) {
      const filipinoRatio = filipinoCount / totalRecognized;
      const englishRatio = englishCount / totalRecognized;

      if (filipinoCount > 0 && englishCount > 0) {
        detectedLanguage = filipinoCount >= englishCount ? "fil" : "en";
        detectedLanguages = ["fil", "en"];
        inputLanguageMode = "mixed";

        languageConfidence =
          Math.min(0.85, 0.5 + Math.min(filipinoRatio, englishRatio));
      } else if (filipinoCount > 0) {
        detectedLanguage = "fil";
        detectedLanguages = ["fil"];
        inputLanguageMode = "single";
        languageConfidence = Math.min(0.85, 0.5 + filipinoRatio * 0.35);
      } else {
        detectedLanguage = "en";
        detectedLanguages = ["en"];
        inputLanguageMode = "single";
        languageConfidence = Math.min(0.85, 0.5 + englishRatio * 0.35);
      }
    }

    const hasUserPreference =
      typeof preferredResponseLanguage === "string" &&
      preferredResponseLanguage.trim().length > 0;

    const responseLanguage = hasUserPreference
      ? preferredResponseLanguage!.trim()
      : detectedLanguage === "und"
        ? "en"
        : detectedLanguage;

    return LanguageMetadataSchema.parse({
      detected_language: detectedLanguage,
      detected_languages: detectedLanguages,
      input_language_mode: inputLanguageMode,
      preferred_response_language: responseLanguage,
      response_language_mode: hasUserPreference
        ? "user_preference"
        : "automatic",
      language_confidence: languageConfidence,
      translation_required: false,
      translation_performed: false,
      translation_metadata: null,
    });
  }


  // ----------------------------------------------------
  // 11.2 INTENT CLASSIFICATION
  // ----------------------------------------------------

  classifyIntent(text: string): IntentClassification {
    const lower = text.toLowerCase();

    // Memory: delete
    if (/\b(delete|forget|burahin|kalimutan|alisin)\b/.test(lower)) {
      return {
        primary: "memory",
        secondary: ["delete"],
        confidence: 0.85,
        nextModules: ["Memory System", "Truth System"],
      };
    }

    // Memory: update
    if (/\b(update|baguhin|i-update|palitan)\b/.test(lower)) {
      return {
        primary: "memory",
        secondary: ["update"],
        confidence: 0.85,
        nextModules: ["Memory System", "Truth System"],
      };
    }

    // Memory: recall
    if (/\b(recall|ano ang sinabi|what did i say|alalahanin|naalala)\b/.test(lower)) {
      return {
        primary: "memory",
        secondary: ["recall"],
        confidence: 0.85,
        nextModules: ["Memory System"],
      };
    }

    // Memory: store
    if (/\b(tandaan|remember|save|store|itago|alalahanin mo)\b/.test(lower)) {
      return {
        primary: "memory",
        secondary: ["store"],
        confidence: 0.85,
        nextModules: ["Memory System", "Truth System"],
      };
    }

    // Memory: search
    if (/\b(search memory|hanapin sa memory|find my memory)\b/.test(lower)) {
      return {
        primary: "memory",
        secondary: ["search"],
        confidence: 0.8,
        nextModules: ["Memory System"],
      };
    }

    // Research
    if (/\b(research|saliksik|literature review|fact.check|mag.research|analisa)\b/.test(lower)) {
      return {
        primary: "research",
        secondary: ["deep_research"],
        confidence: 0.85,
        nextModules: ["Research Engine", "Truth System"],
      };
    }

    // Planning
    if (/\b(roadmap|plano|plan|strategy|timeline|iskedyul)\b/.test(lower)) {
      return {
        primary: "planning",
        secondary: ["action_plan"],
        confidence: 0.85,
        nextModules: ["Planning System", "Reasoning Engine"],
      };
    }

    // Technical
    if (/\b(code|coding|typescript|javascript|sql|debug|implement|function|database|programming)\b/.test(lower)) {
      return {
        primary: "technical",
        secondary: ["code_generation"],
        confidence: 0.85,
        nextModules: ["Reasoning Engine", "Planning System"],
      };
    }

    // Advice
    if (/\b(should i|recommend|recommendation|payo|advice|ano ang mas maganda)\b/.test(lower)) {
      return {
        primary: "advice",
        secondary: ["recommendation"],
        confidence: 0.8,
        nextModules: ["Advisor System", "Truth System"],
      };
    }

    // Future technology
    if (/\b(feasibility|possible ba|what if|future technology|posible bang maimbento)\b/.test(lower)) {
      return {
        primary: "future_tech",
        secondary: ["feasibility_study"],
        confidence: 0.8,
        nextModules: ["Research Engine", "Planning System"],
      };
    }

    // Creative
    if (/\b(idea|ideya|brainstorm|script|story|kwento|design concept)\b/.test(lower)) {
      return {
        primary: "creative",
        secondary: ["ideation"],
        confidence: 0.8,
        nextModules: ["Creative Intelligence"],
      };
    }

    // Project
    if (/\b(project status|project update|progreso ng project|project management)\b/.test(lower)) {
      return {
        primary: "project",
        secondary: ["project_status"],
        confidence: 0.8,
        nextModules: ["Planning System", "Memory System"],
      };
    }

    // System
    if (/\b(system settings|settings change|configuration|system command)\b/.test(lower)) {
      return {
        primary: "system",
        secondary: ["settings_change"],
        confidence: 0.8,
        nextModules: ["Reasoning Engine"],
      };
    }

    // Clarification
    if (/\b(ibig sabihin|clarify|linawin|paki.explain|what do you mean)\b/.test(lower)) {
      return {
        primary: "clarification",
        secondary: ["disambiguation"],
        confidence: 0.8,
        nextModules: ["Reasoning Engine"],
      };
    }

    // Question
    if (
      text.trim().endsWith("?") ||
      /\b(ano|paano|bakit|saan|kailan|sino|what|how|why|where|when|who|explain)\b/.test(lower)
    ) {
      return {
        primary: "question",
        secondary: ["explanatory"],
        confidence: 0.8,
        nextModules: ["Reasoning Engine", "Truth System"],
      };
    }

    // Chat fallback
    return {
      primary: "chat",
      secondary: ["general_conversation"],
      confidence: 0.6,
      nextModules: ["Reasoning Engine"],
    };
  }


  // ----------------------------------------------------
  // 11.3 ENTITY EXTRACTION HELPERS
  // ----------------------------------------------------

  private createEntityId(): string {
    const cryptoObject = globalThis.crypto;

    if (cryptoObject?.randomUUID) {
      return cryptoObject.randomUUID();
    }

    return `entity-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private createMention(
    text: string,
    phrase: string
  ): z.infer<typeof MentionSchema>[] {

    const lowerText = text.toLowerCase();
    const lowerPhrase = phrase.toLowerCase();

    const start = lowerText.indexOf(lowerPhrase);

    if (start < 0) {
      return [];
    }

    return [{
      text: text.slice(start, start + phrase.length),
      start,
      end: start + phrase.length,
    }];
  }

  private createEntity(
    data: {
      type: EntityType;
      subtype?: string;
      name: string;
      normalized_name: string;
      attributes?: Record<string, unknown>;
      mentions: z.infer<typeof MentionSchema>[];
      confidence: number;
      needs_verification?: boolean;
      memory_candidate?: boolean;
    }
  ): BaseEntity {

    return BaseEntitySchema.parse({
      entity_id: this.createEntityId(),
      type: data.type,
      subtype: data.subtype,
      name: data.name,
      normalized_name: data.normalized_name,
      attributes: data.attributes ?? {},
      mentions: data.mentions,
      confidence: data.confidence,
      source: "user_input",
      linked_entities: [],
      metadata: {
        is_new: false,
        needs_verification: data.needs_verification ?? true,
        memory_candidate: data.memory_candidate ?? false,
      },
    });
  }


  // ----------------------------------------------------
  // 11.4 ENTITY EXTRACTION
  // ----------------------------------------------------

  extractEntities(text: string): BaseEntity[] {
    const entities: BaseEntity[] = [];
    const lower = text.toLowerCase();

    // GERSA project / platform
    const gersaMatch = lower.match(/gersa(?:\s+one\s+brain|\s+internet\s+space)?/);

    if (gersaMatch) {
      const name = text.slice(
        gersaMatch.index!,
        gersaMatch.index! + gersaMatch[0].length
      );

      entities.push(this.createEntity({
        type: "project",
        subtype: "gersa",
        name,
        normalized_name: name.toLowerCase().replace(/\s+/g, "-"),
        attributes: {
          category: "GERSA project",
        },
        mentions: this.createMention(text, name),
        confidence: 0.9,
      }));
    }

    // Known technology names
    const technologies = [
      "claude",
      "gemini",
      "openai",
      "groq",
      "pgvector",
      "next.js",
      "react",
      "typescript",
      "javascript",
      "supabase",
      "cloudflare",
    ];

    for (const technology of technologies) {
      const index = lower.indexOf(technology);

      if (index === -1) {
        continue;
      }

      const actualName = text.slice(index, index + technology.length);

      entities.push(this.createEntity({
        type: "technology",
        subtype: technology === "claude" ||
          technology === "gemini" ||
          technology === "openai" ||
          technology === "groq"
          ? "ai_model_or_provider"
          : "software_or_framework",
        name: actualName,
        normalized_name: technology.replace(/\s+/g, "-"),
        attributes: {
          detected_category: "technology",
        },
        mentions: this.createMention(text, actualName),
        confidence: 0.85,
      }));
    }

    // Known GERSA concept
    const conceptMatch = lower.match(/truth before memory/);

    if (conceptMatch) {
      const name = text.slice(
        conceptMatch.index!,
        conceptMatch.index! + conceptMatch[0].length
      );

      entities.push(this.createEntity({
        type: "concept",
        subtype: "principle",
        name,
        normalized_name: "truth-before-memory",
        attributes: {
          domain: "AI architecture",
        },
        mentions: this.createMention(text, name),
        confidence: 0.95,
      }));
    }

    // Basic task phrase detection
    const taskMatch = text.match(
      /\b(implement|create|build|develop|gumawa|gawin|ayusin|i-setup)\b(?:\s+\w+){0,5}/i
    );

    if (taskMatch) {
      const taskName = taskMatch[0].trim();

      entities.push(this.createEntity({
        type: "task",
        subtype: "action",
        name: taskName,
        normalized_name: taskName.toLowerCase().replace(/\s+/g, "-"),
        attributes: {
          status: "detected",
        },
        mentions: this.createMention(text, taskName),
        confidence: 0.75,
      }));
    }

    return entities;
  }


  // ----------------------------------------------------
  // 11.5 ROUTING
  // ----------------------------------------------------

  private route(
    intent: PrimaryIntent
  ): z.infer<typeof RecommendedModuleEnum>[] {

    const routes: Record<
      PrimaryIntent,
      z.infer<typeof RecommendedModuleEnum>[]
    > = {
      question: ["Reasoning Engine", "Truth System"],

      memory: ["Memory System", "Truth System"],

      research: ["Research Engine", "Truth System"],

      planning: ["Planning System", "Reasoning Engine"],

      creative: ["Creative Intelligence"],

      technical: ["Reasoning Engine", "Planning System"],

      advice: ["Advisor System", "Truth System"],

      future_tech: ["Research Engine", "Planning System"],

      project: ["Planning System", "Memory System"],

      system: ["Reasoning Engine"],

      clarification: ["Reasoning Engine"],

      chat: ["Reasoning Engine"],
    };

    return routes[intent];
  }


  // ----------------------------------------------------
  // 11.6 MAIN PROCESSING FUNCTION
  // ----------------------------------------------------

  async process(
    input: string,
    options: InputProcessOptions = {}
  ): Promise<StructuredUnderstandingObject> {

    const startTime = Date.now();

    if (typeof input !== "string" || input.trim().length === 0) {
      throw new Error("Input must be a non-empty string.");
    }

    const text = input.trim();

    // Stage 1: Text modality
    const modality: z.infer<typeof ModalityEnum>[] = ["text"];

    // Stage 2: Language
    const language = this.detectLanguage(
      text,
      options.preferredResponseLanguage
    );

    // Stage 3: Intent
    const intent = this.classifyIntent(text);

    // Stage 4: Entity extraction
    const entities = this.extractEntities(text);

    // Stage 5: Initial quality checks
    const ambiguities: string[] = [];
    const qualityNotes: string[] = [];

    if (intent.confidence < 0.7) {
      ambiguities.push(
        "Intent classification confidence is low. Clarification may be needed."
      );
    }

    if (language.input_language_mode === "unknown") {
      qualityNotes.push(
        "Language could not be confidently identified by the basic keyword detector."
      );
    }

    qualityNotes.push(
      "Language and intent detection currently use basic rule-based heuristics."
    );

    qualityNotes.push(
      "Entity extraction currently recognizes only a limited set of known entities."
    );

    // Stage 6: Build SUO
    const rawSuo = {
      input_id: this.createEntityId(),
      modality,
      raw_content_summary: text.slice(0, 200),
      extracted_text: text,

      detected_language: language.detected_language,
      language,

      primary_intent: intent.primary,
      secondary_intents: intent.secondary,
      intent_confidence: intent.confidence,

      entities,

      key_requirements: [],
      ambiguities,

      completeness_score: ambiguities.length > 0 ? 0.7 : 1,

      needs_user_clarification: ambiguities.length > 0,
      clarification_questions: ambiguities.length > 0
        ? ["Can you clarify what you want GERSA to do?"]
        : [],

      safety_flags: [],
      quality_notes,

      context_used: [],

      recommended_next_modules: this.route(intent.primary),

      routing_reason: `Selected modules based on primary intent: ${intent.primary}`,

      confidence: intent.confidence,

      processing_time_ms: Date.now() - startTime,

      created_at: new Date().toISOString(),

      version: "1.3" as const,
    };

    // Stage 7: Validate SUO
    return StructuredUnderstandingObjectSchema.parse(rawSuo);
  }
}


// ======================================================
// 12. BASIC TEST CASES
// ======================================================

export async function runInputEngineTests() {
  const engine = new InputUnderstandingEngine();

  const testInputs = [
    "Tandaan mo na gusto ko ng Tagalog na sagot",

    "What is GERSA One Brain?",

    "Let's research about Claude and Gemini",

    "Gumawa tayo ng roadmap para sa GERSA project",

    "Implement match_memories function para sa GERSA One Brain",

    "Ano ang Truth Before Memory?",
  ];

  const results: StructuredUnderstandingObject[] = [];

  for (const input of testInputs) {
    const result = await engine.process(input);
    results.push(result);
  }

  return results;
}


// ======================================================
// END OF GERSA INPUT UNDERSTANDING ENGINE v1.0
// ======================================================
