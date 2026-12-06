import { describe, it, expect } from "vitest";
import {
  detectFilipino,
  FilipinoDetector,
  createFilipinoDetector
} from "../packages/input-understanding-engine/src/v3/analyzers/language/detectors/FilipinoDetector.ts";

describe("GERSA v3 Filipino Detector", () => {
  it("detects common Filipino words", () => {
    const result = detectFilipino("Ako ay pupunta sa bahay.");

    expect(result.detected).toBe(true);
    expect(result.matched_words).toContain("ako");
    expect(result.matched_words).toContain("sa");
  });

  it("detects Filipino polite expressions", () => {
    const result = detectFilipino("Opo, salamat po.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain("polite_expression");
  });

  it("detects common Filipino phrases", () => {
    const result = detectFilipino("Maraming salamat.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain("common_filipino_phrase");
  });

  it("detects Filipino question expressions", () => {
    const result = detectFilipino("Paano ito gawin?");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "filipino_question_expression"
    );
  });

  it("detects Filipino affix patterns", () => {
    const result = detectFilipino("Maglalaro ako bukas.");

    expect(result.matched_patterns).toContain("filipino_affix");
  });

  it("detects Filipino reduplication patterns", () => {
    const result = detectFilipino("Araw-araw akong nag-aaral.");

    expect(result.matched_patterns).toContain(
      "filipino_reduplication"
    );
  });

  it("returns token count", () => {
    const result = detectFilipino("Ako ay masaya.");

    expect(result.token_count).toBe(3);
  });

  it("returns a score and bounded confidence", () => {
    const result = detectFilipino("Ako ay masaya.");

    expect(result.score).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(0.98);
  });

  it("does not detect an empty string", () => {
    const result = detectFilipino("");

    expect(result.detected).toBe(false);
    expect(result.score).toBe(0);
    expect(result.confidence).toBe(0);
  });

  it("handles uppercase Filipino text", () => {
    const result = detectFilipino("KUMUSTA KA?");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "common_filipino_phrase"
    );
  });

  it("removes duplicate matched words", () => {
    const result = detectFilipino("Ako, ako, ako ay masaya.");

    const uniqueWords = new Set(result.matched_words);

    expect(result.matched_words.length).toBe(uniqueWords.size);
  });

  it("creates a working detector instance", () => {
    const detector = createFilipinoDetector();
    const result = detector.detect("Maraming salamat.");

    expect(detector).toBeInstanceOf(FilipinoDetector);
    expect(detector.name).toBe("filipino-detector");
    expect(result.detected).toBe(true);
  });

  it("rejects non-string input through the exported function", () => {
    expect(() => detectFilipino(null)).toThrow(TypeError);
  });

  it("rejects non-string input through the class method", () => {
    const detector = new FilipinoDetector();

    expect(() => detector.detect(null)).toThrow(TypeError);
  });
});
