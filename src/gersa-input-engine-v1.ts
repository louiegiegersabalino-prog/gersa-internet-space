
/**
 * GERSA INPUT UNDERSTANDING ENGINE v1.0
 * Initial foundation
 *
 * Purpose:
 * Receive user input and prepare a structured
 * understanding object for GERSA One Brain.
 *
 * DESIGN DRAFT — not yet connected to Central Core.
 */

export type InputModality =
  | "text"
  | "image"
  | "document"
  | "audio"
  | "video";

export type LanguageMode =
  | "single"
  | "mixed"
  | "unknown";

export type PrimaryIntent =
  | "question"
  | "memory"
  | "research"
  | "planning"
  | "creative"
  | "technical"
  | "advice"
  | "future_tech"
  | "project"
  | "system"
  | "clarification"
  | "chat";

export interface LanguageMetadata {
  detected_language: string;
  detected_languages: string[];
  input_language_mode: LanguageMode;
  preferred_response_language: string;
  response_language_mode: "automatic" | "user_preference";
  language_confidence: number;
}

export interface StructuredUnderstandingObject {
  input_id: string;
  modality: InputModality[];
  raw_content_summary: string;
  extracted_text: string;
  language: LanguageMetadata;
  primary_intent: PrimaryIntent;
  secondary_intents: string[];
  entities: unknown[];
  key_requirements: string[];
  ambiguities: string[];
  needs_user_clarification: boolean;
  safety_flags: string[];
  recommended_next_modules: string[];
  confidence: number;
  version: "1.3";
}

export class InputUnderstandingEngine {
  async process(
    input: string
  ): Promise<StructuredUnderstandingObject> {
    const text = input.trim();

    const language = this.detectLanguage(text);
    const intent = this.detectIntent(text);

    return {
      input_id: this.createInputId(),
      modality: ["text"],
      raw_content_summary: text,
      extracted_text: text,
      language,
      primary_intent: intent.primary,
      secondary_intents: intent.secondary,
      entities: [],
      key_requirements: [],
      ambiguities: [],
      needs_user_clarification: false,
      safety_flags: [],
      recommended_next_modules: this.route(intent.primary),
      confidence: 0.5,
      version: "1.3",
    };
  }

  private detectLanguage(text: string): LanguageMetadata {
    const filipinoWords = [
      "ako", "ikaw", "ito", "iyan", "ang",
      "ng", "sa", "mo", "ko", "gusto",
      "natin", "tandaan", "salamat", "paano",
    ];

    const englishWords = [
      "the", "this", "that", "you", "your",
      "is", "are", "want", "remember",
      "please", "how", "what", "and",
    ];

    const words = text.toLowerCase().match(/\b[\p{L}]+\b/gu) ?? [];

    const filCount = words.filter(w => filipinoWords.includes(w)).length;
    const enCount = words.filter(w => englishWords.includes(w)).length;

    let detected = "und";
    let languages = ["und"];
    let mode: LanguageMode = "unknown";

    if (filCount > 0 && enCount > 0) {
      detected = filCount >= enCount ? "fil" : "en";
      languages = ["fil", "en"];
      mode = "mixed";
    } else if (filCount > 0) {
      detected = "fil";
      languages = ["fil"];
      mode = "single";
    } else if (enCount > 0) {
      detected = "en";
      languages = ["en"];
      mode = "single";
    }

    return {
      detected_language: detected,
      detected_languages: languages,
      input_language_mode: mode,
      preferred_response_language: detected === "und" ? "en" : detected,
      response_language_mode: "automatic",
      language_confidence: 0.5,
    };
  }

  private detectIntent(text: string): {
    primary: PrimaryIntent;
    secondary: string[];
  } {
    const value = text.toLowerCase();

    if (/\b(tandaan|remember|save|i-save|itago)\b/.test(value)) {
      return { primary: "memory", secondary: ["store"] };
    }

    if (/\b(research|saliksik|hanapin|search)\b/.test(value)) {
      return { primary: "research", secondary: ["deep_research"] };
    }

    if (/\b(code|coding|program|debug|sql)\b/.test(value)) {
      return { primary: "technical", secondary: ["code_generation"] };
    }

    if (/\b(plan|plano|roadmap)\b/.test(value)) {
      return { primary: "planning", secondary: ["action_plan"] };
    }

    if (value.endsWith("?") || /\b(ano|paano|bakit|what|how|why)\b/.test(value)) {
      return { primary: "question", secondary: ["factual"] };
    }

    return { primary: "chat", secondary: ["general_conversation"] };
  }

  private route(intent: PrimaryIntent): string[] {
    const routes: Record<PrimaryIntent, string[]> = {
      question: ["Truth System", "Reasoning Engine"],
      memory: ["Memory System", "Truth System"],
      research: ["Research Engine", "Truth System"],
      planning: ["Planning System", "Reasoning Engine"],
      creative: ["Creative Intelligence"],
      technical: ["Reasoning Engine"],
      advice: ["Advisor System", "Truth System"],
      future_tech: ["Research Engine", "Planning System"],
      project: ["Planning System", "Memory System"],
      system: ["Security & Privacy Intelligence"],
      clarification: ["Reasoning Engine"],
      chat: ["Reasoning Engine"],
    };

    return routes[intent];
  }

  private createInputId(): string {
    return globalThis.crypto?.randomUUID?.()
      ?? `input_${Date.now()}`;
  }
}
