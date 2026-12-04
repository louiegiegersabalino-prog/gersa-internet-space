/**
 * GERSA Input Understanding Engine v3
 * Taglish Language Detector
 *
 * Heuristic detector for Filipino-English code-switching.
 * This is not a machine-learning model.
 */

export interface TaglishDetectionResult {
  detected: boolean;
  score: number;
  confidence: number;
  filipino_matches: string[];
  english_matches: string[];
  matched_patterns: string[];
  token_count: number;
  language_switches: number;
}

type Language = "filipino" | "english" | "unknown";

interface LanguageToken {
  word: string;
  language: Language;
}

const FILIPINO_WORDS = new Set([
  "ako", "ikaw", "siya", "kami", "tayo", "kayo", "sila",
  "ko", "mo", "niya", "namin", "natin", "ninyo", "nila",
  "ang", "ng", "mga", "sa", "kay", "kina",
  "pero", "kasi", "dahil", "kung", "kapag",
  "hindi", "di", "wala", "may", "meron",
  "ito", "iyan", "iyon", "dito", "diyan", "doon",
  "ano", "sino", "saan", "bakit", "paano", "kailan",
  "paki", "naman", "lang", "rin", "din", "daw", "raw",
  "ba", "po", "opo", "nga", "pala",
  "gusto", "kailangan", "puwede", "pwede",
  "gawa", "gumawa", "tulong", "tulungan",
  "tingnan", "suriin", "ayos", "ayusin",
  "buksan", "isara", "simulan", "ituloy",
  "salamat", "kamusta", "kumusta",
  "ngayon", "bukas", "kahapon",
  "natin", "nating", "yung", "itong", "iyong"
]);

const ENGLISH_WORDS = new Set([
  "the", "a", "an", "and", "or", "but",
  "is", "am", "are", "was", "were",
  "have", "has", "had", "do", "does", "did",
  "i", "you", "he", "she", "it", "we", "they",
  "my", "your", "our", "their",
  "this", "that", "these", "those",
  "what", "when", "where", "why", "who", "how",
  "can", "could", "will", "would", "should",
  "not", "please", "thanks", "sure",
  "want", "need", "like", "know", "think",
  "make", "create", "build", "write", "read",
  "help", "show", "tell", "give", "get",
  "use", "find", "search", "check", "review",
  "work", "start", "stop", "continue", "finish",
  "good", "bad", "better", "best", "new",
  "here", "there", "now", "today", "tomorrow",
  "with", "without", "from", "about",
  "for", "to", "of", "in", "on", "at", "by",
  "website", "system", "project", "file", "code",
  "computer", "internet", "application",
  "update", "fix", "open", "send", "save",
  "ready", "available", "possible", "understand",
  "morning", "evening", "afternoon"
]);

const TAGLISH_PATTERNS: Array<{
  name: string;
  pattern: RegExp;
  weight: number;
}> = [
  {
    name: "filipino_request_with_english_action",
    pattern: /\b(?:paki|puwede|pwede|kailangan)\b.{0,50}\b(?:check|review|create|build|open|update|fix|help|send|save)\b/giu,
    weight: 2
  },
  {
    name: "english_request_with_filipino_expression",
    pattern: /\b(?:can you|please|i need|i want|help me)\b.{0,60}\b(?:ako|tayo|natin|mo|ko|tulungan|ayusin|tingnan)\b/giu,
    weight: 2
  },
  {
    name: "filipino_negation_with_english",
    pattern: /\b(?:hindi|di|wala)\b.{0,40}\b(?:know|understand|work|working|ready|available|possible|sure)\b/giu,
    weight: 2
  },
  {
    name: "english_phrase_with_filipino_particle",
    pattern: /\b(?:please|check|review|update|fix|help|create|build|send|save)\b.{0,30}\b(?:naman|lang|po|nga|pala)\b/giu,
    weight: 1.5
  }
];

function tokenize(input: string): string[] {
  return input.normalize("NFC").toLowerCase().match(/\p{L}+/gu) ?? [];
}

function classifyToken(word: string): Language {
  const isFilipino = FILIPINO_WORDS.has(word);
  const isEnglish = ENGLISH_WORDS.has(word);

  if (isFilipino && !isEnglish) return "filipino";
  if (isEnglish && !isFilipino) return "english";

  // Shared or ambiguous words are not used to establish a switch.
  return "unknown";
}

function countLanguageSwitches(words: string[]): number {
  const classified: LanguageToken[] = words.map((word) => ({
    word,
    language: classifyToken(word)
  }));

  let previous: Language | null = null;
  let switches = 0;

  for (const token of classified) {
    if (token.language === "unknown") continue;

    if (
      previous !== null &&
      previous !== token.language
    ) {
      switches += 1;
    }

    previous = token.language;
  }

  return switches;
}

function countPatternMatches(
  input: string,
  pattern: RegExp
): number {
  const flags = pattern.flags.includes("g")
    ? pattern.flags
    : `${pattern.flags}g`;

  const safePattern = new RegExp(pattern.source, flags);

  return [...input.matchAll(safePattern)].length;
}

export function detectTaglish(
  input: string
): TaglishDetectionResult {
  if (typeof input !== "string") {
    throw new TypeError("detectTaglish input must be a string.");
  }

  const normalized = input.normalize("NFC").toLowerCase();
  const tokens = tokenize(normalized);

  const filipinoMatches = [
    ...new Set(tokens.filter((word) => FILIPINO_WORDS.has(word)))
  ];

  const englishMatches = [
    ...new Set(tokens.filter((word) => ENGLISH_WORDS.has(word)))
  ];

  const languageSwitches = countLanguageSwitches(tokens);

  const matchedPatterns: string[] = [];
  let patternScore = 0;

  for (const item of TAGLISH_PATTERNS) {
    if (countPatternMatches(normalized, item.pattern) > 0) {
      matchedPatterns.push(item.name);
      patternScore += item.weight;
    }
  }

  const hasFilipino = filipinoMatches.some(
    (word) => classifyToken(word) === "filipino"
  );

  const hasEnglish = englishMatches.some(
    (word) => classifyToken(word) === "english"
  );

  const lexicalScore =
    Math.min(filipinoMatches.length, 5) +
    Math.min(englishMatches.length, 5);

  const totalScore = lexicalScore + patternScore;

  const detected =
    hasFilipino &&
    hasEnglish &&
    languageSwitches >= 1 &&
    totalScore >= 2;

  const confidence = detected
    ? Math.min(
        0.98,
        0.35 +
          Math.min(lexicalScore, 6) * 0.06 +
          Math.min(languageSwitches, 3) * 0.05 +
          Math.min(patternScore, 4) * 0.03
      )
    : 0;

  return {
    detected,
    score: Number(totalScore.toFixed(2)),
    confidence: Number(confidence.toFixed(3)),
    filipino_matches: filipinoMatches,
    english_matches: englishMatches,
    matched_patterns: matchedPatterns,
    token_count: tokens.length,
    language_switches: languageSwitches
  };
}

export class TaglishDetector {
  readonly name = "taglish-detector";
  readonly version = "3.0.0";

  detect(input: string): TaglishDetectionResult {
    return detectTaglish(input);
  }
}

export function createTaglishDetector(): TaglishDetector {
  return new TaglishDetector();
}
