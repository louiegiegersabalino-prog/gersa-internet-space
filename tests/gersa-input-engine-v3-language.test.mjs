
import { describe, it, expect } from "vitest";

import {
  createLanguageAnalyzer
} from "../packages/input-understanding-engine/src/v3/analyzers/language/LanguageAnalyzer.ts";

const analyzer = createLanguageAnalyzer();

function createCurrentState() {
  return {
    confidence: {
      overall: 0,
      language: 0,
      intent: 0,
      context: 0,
      entities: 0,
      references: 0
    }
  };
}

function analyze(input) {
  return analyzer.analyze(input, createCurrentState());
}

describe("GERSA Input Engine v3 - Language Analyzer", () => {
  it("has the correct analyzer identity", () => {
    expect(analyzer.name).toBe("language-analyzer");
    expect(analyzer.version).toBe("3.0.1");
    expect(analyzer.feature).toBe("language_detection");
  });

  it("detects Filipino", () => {
    const result = analyze("Ako ay kailangan ng tulong");

    expect(result.language.detected_language).toBe("Filipino");
    expect(result.language.languages_detected).toContain("Filipino");
    expect(result.language.is_multilingual).toBe(false);
  });

  it("detects English", () => {
    const result = analyze("Please help me build this system");

    expect(result.language.detected_language).toBe("English");
    expect(result.language.languages_detected).toContain("English");
    expect(result.language.is_multilingual).toBe(false);
  });

  it("detects Taglish", () => {
    const result = analyze("Gusto ko to build a new system");

    expect(result.language.detected_language).toBe("Taglish");
    expect(result.language.languages_detected).toContain("Filipino");
    expect(result.language.languages_detected).toContain("English");
    expect(result.language.is_multilingual).toBe(true);
  });

  it("recognizes the informal Filipino greeting spelling used in chat", () => {
    const result = analyze("Ka musta ka?");

    expect(result.language.detected_language).toBe("Filipino");
    expect(result.language.languages_detected).toEqual(["Filipino"]);
  });

  it("handles Filipino informal expressions", () => {
    const result = analyze("Sige tuloy natin ito");

    expect(result.language.detected_language).toBe("Filipino");
  });

  it("handles English technical vocabulary", () => {
    const result = analyze(
      "Please update the software system and check the data"
    );

    expect(result.language.detected_language).toBe("English");
  });

  it("returns unknown for input without enough language signals", () => {
    const result = analyze("12345 !!!");

    expect(result.language.detected_language).toBe("unknown");
    expect(result.language.languages_detected).toEqual([]);
    expect(result.language.is_multilingual).toBe(false);
  });

  it("returns a confidence score between 0 and 1", () => {
    const result = analyze("Ako ay kailangan ng tulong");

    expect(result.language.confidence).toBeGreaterThanOrEqual(0);
    expect(result.language.confidence).toBeLessThanOrEqual(1);
  });

  it("keeps heuristic confidence conservative for short Filipino input", () => {
    const result = analyze("Ako ay kailangan ng tulong");
    expect(result.language.detected_language).toBe("Filipino");
    expect(result.language.confidence).toBeLessThanOrEqual(0.75);
    expect(result.language.confidence).toBeLessThan(0.7);
  });

  it("caps heuristic confidence even when many lexical signals match", () => {
    const result = analyze("Please help me build this system and update the software data");
    expect(result.language.confidence).toBeLessThanOrEqual(0.75);
  });

  it("updates language confidence without changing other confidence fields", () => {
    const current = createCurrentState();
    current.confidence.overall = 0.75;
    current.confidence.intent = 0.8;

    const result = analyzer.analyze(
      "Please help me build this system",
      current
    );

    expect(result.confidence.language).toBe(
      result.language.confidence
    );
    expect(result.confidence.overall).toBe(0.75);
    expect(result.confidence.intent).toBe(0.8);
  });

  it("does not mutate the existing confidence object", () => {
    const current = createCurrentState();
    const originalConfidence = { ...current.confidence };

    analyzer.analyze(
      "Please help me build this system",
      current
    );

    expect(current.confidence).toEqual(originalConfidence);
  });

  it("handles empty input without throwing", () => {
    expect(() => analyze("")).not.toThrow();
  });

  it("handles whitespace input without throwing", () => {
    expect(() => analyze("   ")).not.toThrow();
  });

  it("handles Unicode Filipino characters", () => {
    const result = analyze("Gusto ko ng tulong ngayon");

    expect(result.language.detected_language).toBe("Filipino");
  });
});
