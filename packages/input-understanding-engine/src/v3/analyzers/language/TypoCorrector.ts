/**
 * GERSA Input Understanding Engine v3.1
 * Typo Corrector
 *
 * Deterministic rule-based typo correction.
 * Produces correction suggestions without modifying
 * the user's original input.
 *
 * Tokenization currently supports Unicode letters.
 * Contractions, hyphenated words, and alphanumeric
 * tokens are outside this version's correction scope.
 *
 * This is not a machine-learning model.
 */

export type TypoLanguage = "filipino" | "english" | "unknown";

export interface TypoCorrection {
  original: string;
  suggested: string;
  language: TypoLanguage;
  position: number;
  confidence: number;
}

export interface TypoCorrectionResult {
  original_input: string;
  normalized_input: string;
  corrected_input: string;
  has_corrections: boolean;
  correction_count: number;
  corrections: TypoCorrection[];
}

export interface TypoRule {
  suggested: string;
  language: TypoLanguage;
  confidence?: number;
}

const DEFAULT_CONFIDENCE = 0.95;
const MAX_INPUT_LENGTH = 10_000;

const TYPO_RULES = new Map<string, TypoRule>([
  // Filipino
  ["kmuasta", { suggested: "kumusta", language: "filipino" }],
  ["kamusta", { suggested: "kumusta", language: "filipino" }],
  ["salamt", { suggested: "salamat", language: "filipino" }],
  ["slamat", { suggested: "salamat", language: "filipino" }],
  ["hndi", { suggested: "hindi", language: "filipino" }],
  ["hnd", { suggested: "hindi", language: "filipino", confidence: 0.80 }],
  ["akoe", { suggested: "ako", language: "filipino" }],
  ["kailngan", { suggested: "kailangan", language: "filipino" }],
  ["pki", { suggested: "paki", language: "filipino" }],
  ["tulngan", { suggested: "tulungan", language: "filipino" }],
  ["tulongn", { suggested: "tulungan", language: "filipino" }],
  ["ngyon", { suggested: "ngayon", language: "filipino" }],
  ["sge", { suggested: "sige", language: "filipino" }],
  ["ge", { suggested: "sige", language: "filipino", confidence: 0.70 }],

  // English
  ["teh", { suggested: "the", language: "english" }],
  ["thier", { suggested: "their", language: "english" }],
  ["recieve", { suggested: "receive", language: "english" }],
  ["recieved", { suggested: "received", language: "english" }],
  ["seperate", { suggested: "separate", language: "english" }],
  ["definately", { suggested: "definitely", language: "english" }],
  ["wierd", { suggested: "weird", language: "english" }],
  ["becuase", { suggested: "because", language: "english" }],
  ["langauge", { suggested: "language", language: "english" }],
  ["engish", { suggested: "english", language: "english" }],
  ["systm", { suggested: "system", language: "english" }],
  ["webiste", { suggested: "website", language: "english" }],
  ["projet", { suggested: "project", language: "english" }],
  ["tehcnology", { suggested: "technology", language: "english" }],
  ["tecnology", { suggested: "technology", language: "english" }],
  ["develpment", { suggested: "development", language: "english" }],
  ["reccomend", { suggested: "recommend", language: "english" }],
  ["enviroment", { suggested: "environment", language: "english" }],
  ["adn", { suggested: "and", language: "english", confidence: 0.80 }],
  ["wih", { suggested: "with", language: "english" }],
  ["thsi", { suggested: "this", language: "english" }],
  ["waht", { suggested: "what", language: "english" }],
  ["wrok", { suggested: "work", language: "english" }],
  ["mesage", { suggested: "message", language: "english" }]
]);

function preserveCase(
  original: string,
  suggested: string
): string {
  if (original === original.toUpperCase()) {
    return suggested.toUpperCase();
  }

  if (original === original.toLowerCase()) {
    return suggested.toLowerCase();
  }

  const originalLetters = Array.from(original);
  const suggestedLetters = Array.from(suggested);

  const isTitleCase =
    originalLetters[0] === originalLetters[0].toUpperCase() &&
    originalLetters[0] !== originalLetters[0].toLowerCase() &&
    originalLetters.slice(1).every(
      (letter) => letter === letter.toLowerCase()
    );

  if (isTitleCase) {
    return (
      suggested.charAt(0).toUpperCase() +
      suggested.slice(1).toLowerCase()
    );
  }

  if (originalLetters.length === suggestedLetters.length) {
    return suggestedLetters
      .map((letter, index) => {
        const originalLetter = originalLetters[index];

        return originalLetter === originalLetter.toUpperCase()
          ? letter.toUpperCase()
          : letter.toLowerCase();
      })
      .join("");
  }

  // Do not guess mixed-case formatting when lengths differ.
  return suggested;
}

function normalizeExtraRules(
  extraRules?: Map<string, TypoRule>
): Map<string, TypoRule> {
  const rules = new Map(TYPO_RULES);

  if (!extraRules) {
    return rules;
  }

  for (const [word, rule] of extraRules) {
    const key = word.normalize("NFC").toLowerCase();

    if (!key || !/^\p{L}+$/u.test(key)) {
      throw new TypeError(`Invalid typo rule key: ${word}`);
    }

    if (
      !rule ||
      typeof rule.suggested !== "string" ||
      !/^\p{L}+$/u.test(rule.suggested)
    ) {
      throw new TypeError(`Invalid typo rule for: ${word}`);
    }

    if (
      rule.language !== "filipino" &&
      rule.language !== "english" &&
      rule.language !== "unknown"
    ) {
      throw new TypeError(`Invalid language for typo rule: ${word}`);
    }

    if (
      rule.confidence !== undefined &&
      (
        !Number.isFinite(rule.confidence) ||
        rule.confidence < 0 ||
        rule.confidence > 1
      )
    ) {
      throw new RangeError(
        `Confidence for "${word}" must be between 0 and 1.`
      );
    }

    rules.set(key, { ...rule });
  }

  return rules;
}

export function correctTypos(
  input: string,
  extraRules?: Map<string, TypoRule>
): TypoCorrectionResult {
  if (typeof input !== "string") {
    throw new TypeError("correctTypos input must be a string.");
  }

  if (input.length > MAX_INPUT_LENGTH) {
    throw new RangeError(
      `Input exceeds the ${MAX_INPUT_LENGTH} character limit.`
    );
  }

  const normalizedInput = input.normalize("NFC");

  if (normalizedInput.trim().length === 0) {
    return {
      original_input: input,
      normalized_input: normalizedInput,
      corrected_input: normalizedInput,
      has_corrections: false,
      correction_count: 0,
      corrections: []
    };
  }

  const rules = normalizeExtraRules(extraRules);
  const corrections: TypoCorrection[] = [];

  const correctedInput = normalizedInput.replace(
    /\p{L}+/gu,
    (original, offset: number) => {
      const normalizedWord = original.toLowerCase();
      const rule = rules.get(normalizedWord);

      if (!rule) {
        return original;
      }

      const suggested = preserveCase(
        original,
        rule.suggested
      );

      corrections.push({
        original,
        suggested,
        language: rule.language,
        position: offset,
        confidence: rule.confidence ?? DEFAULT_CONFIDENCE
      });

      return suggested;
    }
  );

  return {
    original_input: input,
    normalized_input: normalizedInput,
    corrected_input: correctedInput,
    has_corrections: corrections.length > 0,
    correction_count: corrections.length,
    corrections
  };
}

export class TypoCorrector {
  readonly name = "typo-corrector";
  readonly version = "3.1.0";

  constructor(
    private readonly extraRules?: Map<string, TypoRule>
  ) {}

  correct(input: string): TypoCorrectionResult {
    return correctTypos(input, this.extraRules);
  }
}

export function createTypoCorrector(
  extraRules?: Map<string, TypoRule>
): TypoCorrector {
  return new TypoCorrector(extraRules);
}
