
/**
 * GERSA Input Understanding Engine v3
 * Filipino Language Detector
 *
 * Deterministic lexical and linguistic signal detector.
 * This is a heuristic component, not a machine-learning model.
 */

export interface FilipinoDetectionResult {
  detected: boolean;
  score: number;
  confidence: number;
  matched_words: string[];
  matched_patterns: string[];
  token_count: number;
}

const FILIPINO_WORDS = new Set([
  "ako", "ikaw", "siya", "kami", "tayo", "kayo", "sila",
  "ko", "mo", "niya", "natin", "namin", "ninyo", "nila",
  "ang", "ng", "mga", "sa", "kay", "kina", "si", "sina",
  "ito", "iyan", "iyon", "dito", "diyan", "doon",
  "hindi", "oo", "opo", "po", "ba", "naman", "pala",
  "pero", "kasi", "kung", "kapag", "dahil", "kaya",
  "gusto", "kailangan", "puwede", "pwede", "maaari",
  "gawin", "ginawa", "gumawa", "magagawa", "bakit",
  "paano", "saan", "ano", "kailan", "sino", "alin",
  "sige", "salamat", "tulong", "muna", "tuloy",
  "bilisan", "talaga", "lang", "lamang", "rin", "din",
  "daw", "raw", "meron", "mayroon", "wala", "nasa",
  "paki", "pakisuyo", "maganda", "mahalaga",
  "ngayon", "bukas", "kahapon", "mamaya",
  "simula", "tapos", "una", "sunod", "susunod",
  "dapat", "huwag", "wag", "ayaw", "nais",
  "ating", "para", "mula", "hanggang", "habang",
  "kaya", "noon", "ngunit", "at", "o", "ay",
  "saanman", "kahit", "lahat", "iba", "pareho",
  "bagay", "isip", "isipin", "alam", "naiintindihan",
  "tanong", "sagot", "usap", "sabihin", "pakisabi",
  "tingnan", "tingin", "buksan", "isara", "ilagay",
  "kunin", "ibigay", "dalhin", "punta", "pumunta",
  "natin", "natin", "ninyo", "nila"
]);

const FILIPINO_PATTERNS: Array<{
  name: string;
  pattern: RegExp;
  weight: number;
}> = [
  {
    name: "filipino_affix",
    pattern: /\b(?:mag|nag|pag|mak|nak|um|in|ipa|ipag)[\p{L}]+\b/giu,
    weight: 1.5
  },
  {
    name: "filipino_reduplication",
    pattern: /\b([\p{L}]{2,})-\1\b/giu,
    weight: 1
  },
  {
    name: "polite_expression",
    pattern: /\b(?:po|opo|pakisuyo|pakiusap)\b/giu,
    weight: 2
  },
  {
    name: "filipino_question_expression",
    pattern: /\b(?:ano|bakit|paano|saan|kailan|sino|alin)\b/giu,
    weight: 1.5
  },
  {
    name: "common_filipino_phrase",
    pattern: /\b(?:kumusta ka|maraming salamat|walang anuman|ingat ka|mabuti naman|hindi ko alam)\b/giu,
    weight: 2
  }
];

function tokenize(input: string): string[] {
  return input.toLocaleLowerCase("fil-PH").match(/\p{L}+/gu) ?? [];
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

export function detectFilipino(
  input: string
): FilipinoDetectionResult {
  if (typeof input !== "string") {
    throw new TypeError("detectFilipino input must be a string.");
  }

  const normalized = input.normalize("NFC").toLocaleLowerCase("fil-PH");
  const tokens = tokenize(normalized);

  const matchedWords = [
    ...new Set(tokens.filter((token) => FILIPINO_WORDS.has(token)))
  ];

  const matchedPatterns: string[] = [];
  let patternScore = 0;

  for (const item of FILIPINO_PATTERNS) {
    if (countPatternMatches(normalized, item.pattern) > 0) {
      matchedPatterns.push(item.name);
      patternScore += item.weight;
    }
  }

  const lexicalScore = matchedWords.length;
  const totalScore = lexicalScore + patternScore;

  const confidence = Math.min(
    0.98,
    totalScore === 0
      ? 0
      : 0.30 + Math.min(totalScore, 8) * 0.075
  );

  return {
    detected: totalScore >= 2,
    score: Number(totalScore.toFixed(2)),
    confidence: Number(confidence.toFixed(3)),
    matched_words: matchedWords,
    matched_patterns: matchedPatterns,
    token_count: tokens.length
  };
}

export class FilipinoDetector {
  readonly name = "filipino-detector";
  readonly version = "3.0.0";

  detect(input: string): FilipinoDetectionResult {
    if (typeof input !== "string") {
      throw new TypeError("FilipinoDetector input must be a string.");
    }

    return detectFilipino(input);
  }
}

export function createFilipinoDetector(): FilipinoDetector {
  return new FilipinoDetector();
}
