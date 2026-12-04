import { describe, it, expect } from "vitest";
import {
  detectTaglish,
  TaglishDetector,
  createTaglishDetector
} from "../packages/input-understanding-engine/src/v3/analyzers/language/detectors/TaglishDetector.ts";

describe("GERSA v3 Taglish Detector", () => {
  it("detects Filipino and English in one sentence", () => {
    const result = detectTaglish("Paki check naman yung website.");

    expect(result.detected).toBe(true);
    expect(result.filipino_matches).toContain("paki");
    expect(result.english_matches).toContain("check");
  });

  it("detects Filipino request with English action", () => {
    const result = detectTaglish("Paki update naman ang system.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "filipino_request_with_english_action"
    );
  });

  it("detects English request with Filipino expression", () => {
    const result = detectTaglish("Can you tulungan ako?");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "english_request_with_filipino_expression"
    );
  });

  it("detects Filipino negation with English expression", () => {
    const result = detectTaglish("Hindi ako sure.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "filipino_negation_with_english"
    );
  });

  it("detects English action with Filipino particle", () => {
    const result = detectTaglish("Please check naman.");

    expect(result.detected).toBe(true);
    expect(result.matched_patterns).toContain(
      "english_phrase_with_filipino_particle"
    );
  });

  it("does not detect purely Filipino text as Taglish", () => {
    const result = detectTaglish("Kumusta ka? Salamat po.");

    expect(result.detected).toBe(false);
    expect(result.language_switches).toBe(0);
  });

  it("does not detect purely English text as Taglish", () => {
    const result = detectTaglish("The system is working well.");

    expect(result.detected).toBe(false);
    expect(result.language_switches).toBe(0);
  });

  it("returns token count", () => {
    const result = detectTaglish("Paki check ang website.");

    expect(result.token_count).toBe(4);
  });

  it("reports a language switch when both languages are present", () => {
    const result = detectTaglish("Paki check ang website.");

    expect(result.language_switches).toBe(1);
  });

  it("returns bounded confidence", () => {
    const result = detectTaglish("Paki update naman ang system.");

    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(0.98);
  });

  it("does not detect an empty string", () => {
    const result = detectTaglish("");

    expect(result.detected).toBe(false);
    expect(result.score).toBe(0);
    expect(result.confidence).toBe(0);
  });

  it("removes duplicate matched words", () => {
    const result = detectTaglish(
      "Paki check ako, ako, ako sa website."
    );

    expect(result.filipino_matches.length).toBe(
      new Set(result.filipino_matches).size
    );

    expect(result.english_matches.length).toBe(
      new Set(result.english_matches).size
    );
  });

  it("creates a working detector instance", () => {
    const detector = createTaglishDetector();
    const result = detector.detect("Paki check naman yung website.");

    expect(detector).toBeInstanceOf(TaglishDetector);
    expect(detector.name).toBe("taglish-detector");
    expect(result.detected).toBe(true);
  });

  it("rejects non-string input", () => {
    expect(() => detectTaglish(null)).toThrow(TypeError);

    const detector = new TaglishDetector();

    expect(() => detector.detect(null)).toThrow(TypeError);
  });
});
