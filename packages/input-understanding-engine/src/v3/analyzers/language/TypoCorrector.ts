
/**
 * GERSA Input Understanding Engine v3.1
 * Typo Corrector
 *
 * Deterministic rule-based typo correction.
 * Produces correction suggestions without modifying
 * the user's original input.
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

  const letters = Array.from(original);
  const firstLetter = letters[0];

  if (
    firstLetter &&
    firstLetter === firstLetter.toUpperCase() &&
    firstLetter !== firstLetter.toLowerCase()
  ) {
    return (
      suggested.charAt(0).toUpperCase() +
      suggested.slice(1).toLowerCase()
    );
  }

  // Mixed-case input: retain the dictionary's normal casing.
  return suggested;
}

export function correctTypos(
  input: string,
  extraRules?: Map<string, TypoRule>
): TypoCorrectionResult {
  if (typeof input !== "string") {
    throw new TypeError("correctTypos input must be a string.");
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

  const rules = new Map(TYPO_RULES);

  if (extraRules) {
    for (const [word, rule] of extraRules) {
      rules.set(word.normalize("NFC").toLowerCase(), rule);
    }
  }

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
