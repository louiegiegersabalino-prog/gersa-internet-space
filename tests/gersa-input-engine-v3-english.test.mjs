import { describe, it, expect } from "vitest";
import {
  detectEnglish,
  EnglishDetector,
  createEnglishDetector
} from "../packages/input-understanding-engine/src/v3/analyzers/language/detectors/EnglishDetector.ts";

describe("GERSA v3 English Detector", () => {
  it("detects common English words", () => {
    const result = detectEnglish("I want to build a new website.");

    expect(result.detected).toBe(true);
    expect(result.matched_words).toContain("want");
    expect(result.matched_words).toContain("website");
  });

  it("detects English auxiliary verbs", () => {
    const result = detectEnglish("I am working and they are waiting.");

    expect(result.matched_patterns).toContain(
      "english_auxiliary_verb"
    );
  });

  it("detects English articles", () => {
    const result = detectEnglish("The application is ready.");

    expect(result.matched_patterns).toContain("english_article");
  });

  it("detects English question expressions", () => {
    const result = detectEnglish("How can I improve this system?");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "english_question_expression"
    );
  });

  it("detects English polite expressions", () => {
    const result = detectEnglish("Please help me.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "english_polite_expression"
    );
  });

  it("detects common English phrases", () => {
    const result = detectEnglish("How are you?");

    expect(result.matched_patterns).toContain(
      "common_english_phrase"
    );
  });

  it("returns token count", () => {
    const result = detectEnglish("I am happy today.");

    expect(result.token_count).toBe(4);
  });

  it("returns a score and bounded confidence", () => {
    const result = detectEnglish("I want to create something.");

    expect(result.score).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(0.98);
  });

  it("does not detect an empty string", () => {
    const result = detectEnglish("");

    expect(result.detected).toBe(false);
    expect(result.score).toBe(0);
    expect(result.confidence).toBe(0);
  });

  it("handles uppercase English text", () => {
    const result = detectEnglish("GOOD MORNING");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "common_english_phrase"
    );
  });

  it("removes duplicate matched words", () => {
    const result = detectEnglish("I, I, I want to work.");

    const uniqueWords = new Set(result.matched_words);

    expect(result.matched_words.length).toBe(uniqueWords.size);
  });

  it("creates a working detector instance", () => {
    const detector = createEnglishDetector();
    const result = detector.detect("Please help me.");

    expect(detector).toBeInstanceOf(EnglishDetector);
    expect(detector.name).toBe("english-detector");
    expect(result.detected).toBe(true);
  });

  it("rejects non-string input", () => {
    expect(() => detectEnglish(null)).toThrow(TypeError);

    const detector = new EnglishDetector();
    expect(() => detector.detect(null)).toThrow(TypeError);
  });
});
