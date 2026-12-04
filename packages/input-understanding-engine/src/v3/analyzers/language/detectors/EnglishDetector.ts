/**
 * GERSA Input Understanding Engine v3
 * English Language Detector
 *
 * Deterministic lexical and linguistic signal detector.
 * This is a heuristic component, not a machine-learning model.
 */

export interface EnglishDetectionResult {
  detected: boolean;
  score: number;
  confidence: number;
  matched_words: string[];
  matched_patterns: string[];
  token_count: number;
}

const ENGLISH_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then",
  "is", "am", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did",
  "i", "you", "he", "she", "it", "we", "they",
  "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their",
  "this", "that", "these", "those",
  "what", "when", "where", "why", "who", "which", "how",
  "can", "could", "will", "would", "shall", "should",
  "may", "might", "must",
  "not", "no", "yes", "please", "thanks", "thank",
  "hello", "hi", "goodbye", "welcome",
  "want", "need", "like", "love", "know", "think",
  "make", "create", "build", "write", "read", "explain",
  "help", "show", "tell", "give", "take", "get",
  "use", "find", "search", "look", "check", "review",
  "work", "run", "start", "stop", "continue", "finish",
  "good", "bad", "better", "best", "new", "old",
  "big", "small", "important", "different", "same",
  "here", "there", "now", "today", "tomorrow", "yesterday",
  "before", "after", "during", "again", "always", "never",
  "because", "although", "while", "since", "until",
  "with", "without", "from", "into", "onto", "about",
  "for", "to", "of", "in", "on", "at", "by", "as",
  "up", "down", "out", "over", "under",
  "message", "question", "answer", "request", "task",
  "project", "system", "file", "code", "language",
  "computer", "internet", "website", "application"
]);

const ENGLISH_PATTERNS: Array<{
  name: string;
  pattern: RegExp;
  weight: number;
}> = [
  {
    name: "english_auxiliary_verb",
    pattern: /\b(?:is|am|are|was|were|has|have|had|do|does|did|will|would|can|could|should|must)\b/giu,
    weight: 1.5
  },
  {
    name: "english_article",
    pattern: /\b(?:the|a|an)\b/giu,
    weight: 1
  },
  {
    name: "english_question_expression",
    pattern: /\b(?:what|when|where|why|who|which|how)\b/giu,
    weight: 1.5
  },
  {
    name: "english_polite_expression",
    pattern: /\b(?:please|thank you|you're welcome|excuse me|sorry)\b/giu,
    weight: 2
  },
  {
    name: "common_english_phrase",
    pattern: /\b(?:how are you|good morning|good afternoon|good evening|i don't know|see you later)\b/giu,
    weight: 2
  }
];

function tokenize(input: string): string[] {
  return input.toLowerCase().match(/\p{L}+/gu) ?? [];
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

export function detectEnglish(
  input: string
): EnglishDetectionResult {
  if (typeof input !== "string") {
    throw new TypeError("detectEnglish input must be a string.");
  }

  const normalized = input.normalize("NFC").toLowerCase();
  const tokens = tokenize(normalized);

  const matchedWords = [
    ...new Set(tokens.filter((token) => ENGLISH_WORDS.has(token)))
  ];

  const matchedPatterns: string[] = [];
  let patternScore = 0;

  for (const item of ENGLISH_PATTERNS) {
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

export class EnglishDetector {
  readonly name = "english-detector";
  readonly version = "3.0.0";

  detect(input: string): EnglishDetectionResult {
    return detectEnglish(input);
  }
}

export function createEnglishDetector(): EnglishDetector {
  return new EnglishDetector();
}
