/**
 * GERSA Input Understanding Engine v3
 * Language Analyzer
 *
 * Detects Filipino, English, and Taglish using
 * deterministic lexical signals.
 *
 * This is a baseline heuristic analyzer, not an
 * AI or machine-learning language model.
 */

import type {
  PipelineAnalyzer,
  AnalyzerOutput
} from "../../core/pipeline.js";

import type {
  InputUnderstanding
} from "../../types/schema.js";

const FILIPINO_SIGNALS = new Set([
  "ako", "ikaw", "ka", "siya", "kami", "tayo", "kayo", "sila",
  "musta", "kamusta", "kumusta",
  "ko", "mo", "natin", "namin", "ninyo",
  "ang", "ng", "mga", "sa", "kay", "kina",
  "hindi", "oo", "opo", "po", "ba",
  "pero", "kasi", "kung", "kapag", "dahil",
  "ito", "iyan", "iyon", "dito", "diyan", "doon",
  "gusto", "kailangan", "puwede", "pwede",
  "gawin", "bakit", "paano", "saan", "ano",
  "kailan", "sino", "alin",
  "sige", "salamat", "tulong", "muna",
  "tuloy", "bilisan", "naman", "talaga",
  "lang", "rin", "din", "daw", "raw",
  "meron", "mayroon", "wala", "nasa",
  "paki", "pakisuyo", "maganda", "mahalaga",
  "ngayon", "bukas", "kahapon", "mamaya",
  "simula", "tapos", "una", "sunod",
  "dapat", "huwag", "wag", "ayaw",
  "nais", "kaya", "kapwa", "ating"
]);

const ENGLISH_SIGNALS = new Set([
  "the", "is", "are", "was", "were",
  "and", "or", "but", "because", "if",
  "then", "when", "where", "what", "why",
  "who", "which", "how",
  "this", "that", "these", "those",
  "i", "you", "he", "she", "we", "they",
  "me", "him", "her", "us", "them",
  "my", "your", "his", "our", "their",
  "please", "thank", "thanks", "help",
  "want", "need", "make", "create",
  "build", "develop", "change", "update",
  "show", "tell", "explain", "check",
  "find", "search", "use", "work",
  "with", "from", "for", "to", "of",
  "in", "on", "at", "by", "about",
  "can", "could", "would", "should",
  "will", "shall", "do", "does", "did",
  "have", "has", "had", "not", "no",
  "yes", "okay", "ok", "good", "better",
  "best", "first", "next", "last",
  "before", "after", "now", "today",
  "tomorrow", "yesterday", "continue",
  "start", "stop", "finish", "complete",
  "project", "system", "website", "software",
  "engine", "memory", "language", "data"
]);

interface LanguageScores {
  filipino: number;
  english: number;
}

function tokenize(input: string): string[] {
  return input.normalize("NFC").toLowerCase().match(/\p{L}+/gu) ?? [];
}

function calculateScores(tokens: string[]): LanguageScores {
  const scores: LanguageScores = {
    filipino: 0,
    english: 0
  };

  for (const token of tokens) {
    if (FILIPINO_SIGNALS.has(token)) {
      scores.filipino += 1;
    }

    if (ENGLISH_SIGNALS.has(token)) {
      scores.english += 1;
    }
  }

  return scores;
}

function calculateConfidence(
  scores: LanguageScores,
  detectedLanguage: string
): number {
  const total = scores.filipino + scores.english;

  if (detectedLanguage === "unknown" || total === 0) {
    return 0.1;
  }

  // Lexical overlap is weak evidence; avoid presenting a few matched words
  // as near-certain language identification.
  const evidenceStrength = Math.min(total, 8) * 0.045;

  if (detectedLanguage === "Taglish") {
    const balance = Math.min(
      scores.filipino,
      scores.english
    ) / Math.max(scores.filipino, scores.english);

    return Math.min(
      0.75,
      0.35 + evidenceStrength + balance * 0.15
    );
  }

  const dominant = Math.max(
    scores.filipino,
    scores.english
  );

  const weaker = Math.min(
    scores.filipino,
    scores.english
  );

  const dominance = (dominant - weaker) / total;

  return Math.min(
    0.75,
    0.35 + evidenceStrength + dominance * 0.15
  );
}

function detectLanguage(input: string): {
  detected_language: string;
  languages_detected: string[];
  is_multilingual: boolean;
  confidence: number;
} {
  const tokens = tokenize(input);
  const scores = calculateScores(tokens);

  const hasFilipino = scores.filipino >= 2;
  const hasEnglish = scores.english >= 2;

  let detectedLanguage = "unknown";
  let languagesDetected: string[] = [];

  if (hasFilipino && hasEnglish) {
    const total = scores.filipino + scores.english;

    const filipinoRatio = scores.filipino / total;
    const englishRatio = scores.english / total;

    if (filipinoRatio >= 0.20 && englishRatio >= 0.20) {
      detectedLanguage = "Taglish";
      languagesDetected = ["Filipino", "English"];
    } else if (scores.filipino > scores.english) {
      detectedLanguage = "Filipino";
      languagesDetected = ["Filipino"];
    } else {
      detectedLanguage = "English";
      languagesDetected = ["English"];
    }
  } else if (hasFilipino) {
    detectedLanguage = "Filipino";
    languagesDetected = ["Filipino"];
  } else if (hasEnglish) {
    detectedLanguage = "English";
    languagesDetected = ["English"];
  }

  const confidence = calculateConfidence(
    scores,
    detectedLanguage
  );

  return {
    detected_language: detectedLanguage,
    languages_detected: languagesDetected,
    is_multilingual: languagesDetected.length > 1,
    confidence
  };
}

export class LanguageAnalyzer implements PipelineAnalyzer {
  readonly name = "language-analyzer";
  readonly version = "3.0.1";
  readonly feature = "language_detection" as const;

  analyze(
    input: string,
    current: InputUnderstanding
  ): AnalyzerOutput {
    if (typeof input !== "string") {
      throw new TypeError("LanguageAnalyzer input must be a string.");
    }

    const languageResult = detectLanguage(input);

    return {
      language: languageResult,

      confidence: {
        ...current.confidence,
        language: languageResult.confidence
      }
    };
  }
}

export function createLanguageAnalyzer(): LanguageAnalyzer {
  return new LanguageAnalyzer();
}
