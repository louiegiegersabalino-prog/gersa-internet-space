
import { describe, it, expect } from "vitest";

import {
  detectLanguageSwitches,
  LanguageSwitchDetector,
  createLanguageSwitchDetector
} from "../packages/input-understanding-engine/src/v3/analyzers/language/detectors/LanguageSwitchDetector.ts";

describe("GERSA v3 Language Switch Detector", () => {
  it("detects Filipino to English switch", () => {
    const result = detectLanguageSwitches("Paki check ang website.");

    expect(result.detected).toBe(true);
    expect(result.switch_count).toBe(3);
    expect(result.languages_detected).toEqual(["filipino", "english"]);
  });

  it("detects English to Filipino switch", () => {
    const result = detectLanguageSwitches("Please tulungan ako.");

    expect(result.detected).toBe(true);
    expect(result.switch_count).toBe(1);
    expect(result.switches[0].from).toBe("english");
    expect(result.switches[0].to).toBe("filipino");
  });

  it("detects multiple language transitions", () => {
    const result = detectLanguageSwitches(
      "Paki check ang website please."
    );

    expect(result.detected).toBe(true);
    expect(result.switch_count).toBe(3);
  });

  it("does not detect switches in purely Filipino text", () => {
    const result = detectLanguageSwitches("Kumusta ako at salamat po.");

    expect(result.detected).toBe(false);
    expect(result.switch_count).toBe(0);
  });

  it("does not detect switches in purely English text", () => {
    const result = detectLanguageSwitches("The system is working well.");

    expect(result.detected).toBe(false);
    expect(result.switch_count).toBe(0);
  });

  it("ignores unknown words when counting switches", () => {
    const result = detectLanguageSwitches(
      "Paki xyz check ang website."
    );

    expect(result.detected).toBe(true);
    expect(result.switch_count).toBe(3);
  });

  it("records transition positions and words", () => {
    const result = detectLanguageSwitches("Paki check ang website.");

    expect(result.switches[0]).toEqual({
      from: "filipino",
      to: "english",
      position: 1,
      from_word: "paki",
      to_word: "check"
    });
  });

  it("returns the total token count", () => {
    const result = detectLanguageSwitches("Paki check ang website.");

    expect(result.token_count).toBe(4);
  });

  it("returns bounded confidence", () => {
    const result = detectLanguageSwitches("Paki check ang website.");

    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(0.95);
  });

  it("returns zero confidence when no switch is detected", () => {
    const result = detectLanguageSwitches("Kumusta ako.");

    expect(result.confidence).toBe(0);
  });

  it("handles empty input", () => {
    const result = detectLanguageSwitches("");

    expect(result.detected).toBe(false);
    expect(result.switch_count).toBe(0);
    expect(result.token_count).toBe(0);
  });

  it("rejects non-string input", () => {
    expect(() => detectLanguageSwitches(null)).toThrow(TypeError);
  });

  it("creates a working detector instance", () => {
    const detector = createLanguageSwitchDetector();
    const result = detector.detect("Paki check ang website.");

    expect(detector).toBeInstanceOf(LanguageSwitchDetector);
    expect(detector.name).toBe("language-switch-detector");
    expect(result.detected).toBe(true);
  });

  it("rejects non-string input through the class", () => {
    const detector = new LanguageSwitchDetector();

    expect(() => detector.detect(null)).toThrow(TypeError);
  });
});
