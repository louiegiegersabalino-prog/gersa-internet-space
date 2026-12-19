/**
 * GERSA Input Understanding Engine v3
 * Conservative Intent Analyzer baseline.
 *
 * This is a deterministic English/Filipino phrase-rule baseline, not a
 * general multilingual semantic model. It intentionally returns "unknown"
 * when evidence is weak or competing intents are too close.
 */
import type { PipelineAnalyzer, AnalyzerOutput } from "../../core/pipeline.js";
import type { InputUnderstanding, Intent } from "../../types/schema.js";

type Rule = { intent: Intent; phrases: readonly string[] };

const RULES: readonly Rule[] = [
  { intent: "research", phrases: ["research", "look up", "find sources", "fact check", "verify this", "maghanap ng impormasyon", "magsaliksik", "i verify", "suriin ang source"] },
  { intent: "planning", phrases: ["make a plan", "create a plan", "write a plan", "create a schedule", "create a roadmap", "create a timeline", "plan this", "roadmap", "schedule", "gumawa ng plano", "magplano", "plano natin"] },
  { intent: "creation", phrases: ["create", "generate", "make me", "draw", "sketch", "design", "write a", "build me", "gumawa ka", "gawan mo ako", "gawan mo", "igawa mo", "iguhit", "iguhit mo", "i sketch", "likhain"] },
  { intent: "modification", phrases: ["edit this", "modify", "revise", "improve this", "change this", "update this", "ayusin ito", "baguhin", "pagandahin", "i-edit"] },
  { intent: "troubleshooting", phrases: ["fix this", "debug", "not working", "error", "troubleshoot", "may sira", "hindi gumagana", "ayusin ang error"] },
  { intent: "technical", phrases: ["code", "programming", "api", "database", "server", "software", "website", "programa", "coding"] },
  { intent: "comparison", phrases: ["compare", "difference between", "which is better", "pros and cons", "ikumpara", "alin ang mas maganda", "pagkakaiba"] },
  { intent: "decision_support", phrases: ["should i", "help me decide", "recommend", "what do you suggest", "dapat ko bang", "ano ang rekomendasyon", "tulungan mo akong magdesisyon"] },
  { intent: "explanation", phrases: ["explain", "what does this mean", "how does this work", "ipaliwanag", "ibig sabihin", "paano ito gumagana"] },
  { intent: "question", phrases: ["what is", "who is", "where is", "when is", "why is", "how many", "ano ang", "sino si", "saan ang", "kailan", "bakit"] },
  { intent: "assistance", phrases: ["help me", "assist me", "can you help", "tulungan mo ako", "patulong", "kailangan ko ng tulong"] },
  { intent: "question", phrases: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "good night", "thank you", "thanks", "bye", "goodbye", "kumusta", "kamusta", "ka musta", "kumusta ka", "kamusta ka", "magandang umaga", "magandang hapon", "magandang gabi", "salamat", "sige", "tuloy lang", "go ahead", "okay", "ok", "ingat", "paalam"] }
];

function countPhraseMatches(text: string, phrases: readonly string[]): number {
  let count = 0;
  for (const phrase of phrases) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp("(^|[^\\p{L}\\p{N}])" + escaped + "($|[^\\p{L}\\p{N}])", "iu").test(text)) {
      count += 1;
    }
  }
  return count;
}

// Prefer specific multi-word instructions over generic verbs they contain.
function phraseSpecificity(text: string, phrases: readonly string[]): number {
  let score = 0;
  for (const phrase of phrases) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp("(^|[^\\p{L}\\p{N}])" + escaped + "($|[^\\p{L}\\p{N}])", "iu").test(text)) {
      score += phrase.trim().split(/\s+/u).length;
    }
  }
  return score;
}

export class IntentAnalyzer implements PipelineAnalyzer {
  readonly name = "intent-analyzer";
  readonly version = "3.0.0-baseline";
  readonly feature = "intent_detection" as const;

  analyze(input: string, current: InputUnderstanding): AnalyzerOutput {
    if (typeof input !== "string") {
      throw new TypeError("IntentAnalyzer input must be a string.");
    }

    const normalized = input.normalize("NFC").toLocaleLowerCase();
    const ranked = RULES
      .map((rule) => ({
        intent: rule.intent,
        matches: countPhraseMatches(normalized, rule.phrases),
        specificity: phraseSpecificity(normalized, rule.phrases)
      }))
      .filter((item) => item.matches > 0)
      .sort((a, b) => b.specificity - a.specificity || b.matches - a.matches);

    const first = ranked[0];
    const second = ranked[1];
    // A close second intent with meaningful phrase evidence can indicate
    // multiple requested tasks. This baseline cannot execute task chains,
    // so ask rather than silently dropping one of the requested actions.
    const competingTasks = Boolean(
      first && second &&
      first.intent !== second.intent &&
      second.specificity >= 2 &&
      first.specificity - second.specificity <= 1
    );
    const decisive = Boolean(first && !competingTasks &&
      (!second || first.specificity > second.specificity ||
      (first.specificity === second.specificity && first.matches > second.matches)));

    if (!first || !decisive) {
      return {
        primary_intent: "unknown",
        intent_candidates: ranked.slice(0, 5).map((item) => ({
          intent: item.intent,
          confidence: 0.25,
          evidence: ["Conservative phrase-rule candidate; not sufficient to select a primary intent."]
        })),
        confidence: { ...current.confidence, intent: 0.1 },
        uncertainty: {
          ...current.uncertainty,
          detected: true,
          reasons: [...current.uncertainty.reasons, "Intent evidence is absent or ambiguous."],
          types: [...new Set([...(current.uncertainty.types ?? []), "ambiguous_intent"])]
        },
        clarification: {
          required: true,
          reason: "The request intent could not be determined reliably.",
          questions: ["What would you like GERSA to do?"]
        },
        needs_user_clarification: true
      };
    }

    const confidence = Math.min(0.85, 0.55 + first.matches * 0.1);
    return {
      primary_intent: first.intent,
      intent_candidates: ranked.slice(0, 5).map((item) => ({
        intent: item.intent,
        confidence: item.intent === first.intent ? confidence : 0.3,
        evidence: ["Matched conservative English/Filipino phrase rules."]
      })),
      confidence: { ...current.confidence, intent: confidence },
      uncertainty: {
        ...current.uncertainty,
        detected: current.uncertainty.detected,
        reasons: current.uncertainty.reasons,
        types: current.uncertainty.types ?? []
      },
      clarification: { required: false, reason: null, questions: [] },
      needs_user_clarification: false
    };
  }
}

export function createIntentAnalyzer(): IntentAnalyzer {
  return new IntentAnalyzer();
}
