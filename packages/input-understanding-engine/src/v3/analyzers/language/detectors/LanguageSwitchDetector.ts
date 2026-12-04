/**
 * GERSA Input Understanding Engine v3
 * Language Switch Detector
 *
 * Detects transitions between Filipino and English
 * within a single message.
 *
 * Deterministic heuristic detector.
 * This is not a machine-learning model.
 */

export type DetectedLanguage = "filipino" | "english" | "unknown";

export interface LanguageSwitch {
  from: DetectedLanguage;
  to: DetectedLanguage;
  position: number;
  from_word: string;
  to_word: string;
}

export interface LanguageSwitchDetectionResult {
  detected: boolean;
  switch_count: number;
  languages_detected: DetectedLanguage[];
  switches: LanguageSwitch[];
  token_count: number;
  confidence: number;
}

const FILIPINO_WORDS = new Set([
  "ako", "ikaw", "siya", "kami", "tayo", "kayo", "sila",
  "ko", "mo", "niya", "namin", "natin", "ninyo", "nila",
  "ang", "ng", "mga", "sa", "kay", "kina", "at",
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
  "yung", "itong", "iyong"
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

interface ClassifiedToken {
  word: string;
  language: DetectedLanguage;
  position: number;
}

function tokenize(input: string): string[] {
  return input.normalize("NFC").toLowerCase().match(/\p{L}+/gu) ?? [];
}

function classifyToken(word: string): DetectedLanguage {
  const isFilipino = FILIPINO_WORDS.has(word);
  const isEnglish = ENGLISH_WORDS.has(word);

  if (isFilipino && !isEnglish) return "filipino";
  if (isEnglish && !isFilipino) return "english";

  return "unknown";
}

function classifyTokens(words: string[]): ClassifiedToken[] {
  return words.map((word, position) => ({
    word,
    language: classifyToken(word),
    position
  }));
}

export function detectLanguageSwitches(
  input: string
): LanguageSwitchDetectionResult {
  if (typeof input !== "string") {
    throw new TypeError(
      "detectLanguageSwitches input must be a string."
    );
  }

  const words = tokenize(input);
  const classified = classifyTokens(words);

  const knownTokens = classified.filter(
    (token) => token.language !== "unknown"
  );

  const languagesDetected = [
    ...new Set(knownTokens.map((token) => token.language))
  ];

  const switches: LanguageSwitch[] = [];

  for (let i = 1; i < knownTokens.length; i += 1) {
    const previous = knownTokens[i - 1];
    const current = knownTokens[i];

    if (previous.language !== current.language) {
      switches.push({
        from: previous.language,
        to: current.language,
        position: current.position,
        from_word: previous.word,
        to_word: current.word
      });
    }
  }

  const switchCount = switches.length;

  const confidence =
    switchCount === 0
      ? 0
      : Math.min(
          0.95,
          0.50 + Math.min(switchCount, 4) * 0.08
        );

  return {
    detected: switchCount > 0,
    switch_count: switchCount,
    languages_detected: languagesDetected,
    switches,
    token_count: words.length,
    confidence: Number(confidence.toFixed(3))
  };
}

export class LanguageSwitchDetector {
  readonly name = "language-switch-detector";
  readonly version = "3.0.0";

  detect(input: string): LanguageSwitchDetectionResult {
    return detectLanguageSwitches(input);
  }
}

export function createLanguageSwitchDetector(): LanguageSwitchDetector {
  return new LanguageSwitchDetector();
}
