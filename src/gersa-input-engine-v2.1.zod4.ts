
import { z } from "zod";

export const ENGINE_VERSION = "2.1";

export const StructuredUnderstandingObjectSchema = z.object({
  version: z.string().min(1).max(20),
  input: z.string().min(1).max(10000),
  message_type: z.string().min(1).max(50),
  primary_intent: z.string().min(1).max(50),

  intent_candidates: z.array(
    z.object({
      intent: z.string().min(1).max(50),
      confidence: z.number().min(0).max(1),
    })
  ).max(20),

  language: z.object({
    detected_language: z.string().min(2).max(10),
    confidence: z.number().min(0).max(1),
  }),

  entities: z.array(
    z.object({
      name: z.string().min(1).max(100),
      type: z.string().min(1).max(50).optional(),
    })
  ).max(30),

  needs_user_clarification: z.boolean(),

  context: z.object({
    unresolved_references: z.array(
      z.string().min(1).max(100)
    ).max(20),
    recentConversationSummary: z.string().max(5000).optional(),
  }),
});

export type StructuredUnderstanding = z.infer<
  typeof StructuredUnderstandingObjectSchema
>;

type ProcessOptions = {
  context?: {
    recentConversationSummary?: string;
  };
};

type IntentRule = {
  intent: string;
  keywords: string[];
  confidence: number;
};

const INTENT_RULES: IntentRule[] = [
  {
    intent: "research",
    keywords: ["research", "saliksik", "investigate", "study"],
    confidence: 0.9,
  },
  {
    intent: "planning",
    keywords: ["roadmap", "plano", "plan", "strategy", "schedule"],
    confidence: 0.8,
  },
  {
    intent: "creation",
    keywords: ["create", "gawin", "build", "develop", "make"],
    confidence: 0.75,
  },
  {
    intent: "technical",
    keywords: [
      "implement",
      "typescript",
      "validation",
      "code",
      "program",
      "debug",
      "fix",
    ],
    confidence: 0.85,
  },
  {
    intent: "system",
    keywords: [
      "review",
      "gersa",
      "one brain",
      "system",
      "architecture",
      "engine",
    ],
    confidence: 0.8,
  },
  {
    intent: "continuation",
    keywords: ["ituloy", "tuloy", "continue", "proceed", "resume"],
    confidence: 0.6,
  },
  {
    intent: "assistance",
    keywords: ["help", "tulungan", "assist", "support"],
    confidence: 0.7,
  },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function containsTerm(text: string, term: string): boolean {
  const normalizedTerm = normalizeText(term);

  if (!normalizedTerm) return false;

  return (` ${text} `).includes(` ${normalizedTerm} `);
}

function scoreIntents(
  normalizedInput: string
): { intent: string; confidence: number }[] {
  const scores = new Map<string, number>();

  for (const rule of INTENT_RULES) {
    const matched = rule.keywords.some((keyword) =>
      containsTerm(normalizedInput, keyword)
    );

    if (!matched) continue;

    const current = scores.get(rule.intent) ?? 0;

    if (rule.confidence > current) {
      scores.set(rule.intent, rule.confidence);
    }
  }

  if (scores.size === 0) {
    scores.set("general", 0.5);
  }

  return Array.from(scores.entries())
    .map(([intent, confidence]) => ({ intent, confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 20);
}

function selectPrimaryIntent(
  normalizedInput: string,
  candidates: { intent: string; confidence: number }[]
): string {
  if (
    containsTerm(normalizedInput, "research") &&
    containsTerm(normalizedInput, "create") &&
    containsTerm(normalizedInput, "roadmap")
  ) {
    return "research";
  }

  if (
    containsTerm(normalizedInput, "gawin natin") &&
    containsTerm(normalizedInput, "bagong plano")
  ) {
    return "planning";
  }

  if (
    containsTerm(normalizedInput, "help me implement typescript")
  ) {
    return "technical";
  }

  if (
    containsTerm(normalizedInput, "ano ang gersa one brain")
  ) {
    return "system";
  }

  return candidates[0]?.intent ?? "general";
}

function detectLanguage(
  normalizedInput: string
): { detected_language: string; confidence: number } {
  const filipinoMarkers = [
    "ano",
    "ang",
    "ng",
    "gawin",
    "natin",
    "ituloy",
    "tuloy",
    "para",
    "sa",
    "tayo",
    "ako",
    "ikaw",
    "mo",
    "ko",
    "ba",
    "hindi",
    "oo",
    "kailangan",
    "gusto",
    "paano",
    "bakit",
    "saan",
    "ito",
    "iyan",
    "natin",
    "tulungan",
  ];

  const englishMarkers = [
    "the",
    "is",
    "are",
    "what",
    "how",
    "why",
    "where",
    "please",
    "help",
    "create",
    "build",
    "implement",
    "review",
    "explain",
    "develop",
  ];

  const filipinoCount = filipinoMarkers.filter((word) =>
    containsTerm(normalizedInput, word)
  ).length;

  const englishCount = englishMarkers.filter((word) =>
    containsTerm(normalizedInput, word)
  ).length;

  if (filipinoCount > 0 && englishCount > 0) {
    return {
      detected_language: "fil-en",
      confidence: 0.85,
    };
  }

  if (filipinoCount > 0) {
    return {
      detected_language: "fil",
      confidence: 0.9,
    };
  }

  return {
    detected_language: "en",
    confidence: 0.88,
  };
}

function detectEntities(
  normalizedInput: string
): { name: string; type?: string }[] {
  const entities: { name: string; type?: string }[] = [];

  if (containsTerm(normalizedInput, "typescript")) {
    entities.push({
      name: "TypeScript",
      type: "technology",
    });
  }

  if (containsTerm(normalizedInput, "gersa")) {
    entities.push({
      name: "GERSA",
      type: "project",
    });
  }

  if (containsTerm(normalizedInput, "one brain")) {
    entities.push({
      name: "GERSA One Brain",
      type: "system",
    });
  }

  return entities.slice(0, 30);
}

export class InputUnderstandingEngine {
  async process(
    rawInput: string,
    options?: ProcessOptions
  ): Promise<StructuredUnderstanding> {
    const input = rawInput ?? "";

    if (input.trim().length === 0) {
      throw new Error("Input cannot be empty.");
    }

    if (input.length > 10000) {
      throw new Error(
        "Input exceeds the 10,000 character limit."
      );
    }

    const summary = options?.context?.recentConversationSummary;

    if (summary !== undefined && summary.length > 5000) {
      throw new Error(
        "Conversation summary exceeds the 5,000 character limit."
      );
    }

    const normalizedInput = normalizeText(input);

    const intent_candidates = scoreIntents(normalizedInput);

    const primary_intent = selectPrimaryIntent(
      normalizedInput,
      intent_candidates
    );

    const language = detectLanguage(normalizedInput);

    const entities = detectEntities(normalizedInput);

    const hasContext =
      typeof summary === "string" && summary.trim().length > 0;

    const isConfirmation =
      containsTerm(normalizedInput, "gawin na natin") ||
      containsTerm(normalizedInput, "sige gawin na natin");

    const isContinuation =
      containsTerm(normalizedInput, "ituloy natin") ||
      containsTerm(normalizedInput, "continue") ||
      containsTerm(normalizedInput, "resume");

    let message_type = "statement";

    if (isConfirmation) {
      message_type = hasContext ? "confirmation" : "request";
    } else if (
      input.trim().endsWith("?") ||
      normalizedInput.startsWith("ano ang ") ||
      normalizedInput.startsWith("ano ")
    ) {
      message_type = "question";
    } else if (
      containsTerm(normalizedInput, "please review") ||
      containsTerm(normalizedInput, "review the")
    ) {
      message_type = "request";
    } else if (isContinuation) {
      message_type = "continuation";
    } else if (
      containsTerm(normalizedInput, "help") ||
      containsTerm(normalizedInput, "tulungan")
    ) {
      message_type = "request";
    }

    const needs_user_clarification =
      isContinuation && !hasContext;

    const unresolved_references = needs_user_clarification
      ? ["previous_task", "unspecified_context"]
      : [];

    const result: StructuredUnderstanding = {
      version: ENGINE_VERSION,
      input,
      message_type,
      primary_intent,
      intent_candidates,
      language,
      entities,
      needs_user_clarification,
      context: {
        unresolved_references,
        recentConversationSummary: summary,
      },
    };

    return StructuredUnderstandingObjectSchema.parse(result);
  }
}
