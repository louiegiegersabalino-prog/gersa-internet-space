import { describe, it, expect } from "vitest";

import {
  correctTypos,
  TypoCorrector,
  createTypoCorrector
} from "../packages/input-understanding-engine/src/v3/analyzers/language/TypoCorrector.ts";

describe("GERSA v3 Typo Corrector", () => {
  it("corrects common Filipino typos", () => {
    const result = correctTypos("Kmuasta, slamat!");

    expect(result.has_corrections).toBe(true);
    expect(result.corrected_input).toBe("Kumusta, salamat!");
    expect(result.correction_count).toBe(2);
  });

  it("corrects common English typos", () => {
    const result = correctTypos("I recieved teh mesage.");

    expect(result.corrected_input).toBe(
      "I received the message."
    );
    expect(result.correction_count).toBe(3);
  });

  it("preserves uppercase words", () => {
    const result = correctTypos("TEH SYSTEM");

    expect(result.corrected_input).toBe("THE SYSTEM");
  });

  it("preserves initial capitalization", () => {
    const result = correctTypos("Kmuasta!");

    expect(result.corrected_input).toBe("Kumusta!");
  });

  it("preserves the original input", () => {
    const input = "Kmuasta, slamat!";
    const result = correctTypos(input);

    expect(result.original_input).toBe(input);
    expect(result.corrected_input).not.toBe(input);
  });

  it("does not change words without known typo rules", () => {
    const input = "GERSA Internet Space is ready.";
    const result = correctTypos(input);

    expect(result.corrected_input).toBe(input);
    expect(result.has_corrections).toBe(false);
    expect(result.correction_count).toBe(0);
  });

  it("returns correction details", () => {
    const result = correctTypos("Kmuasta ako.");

    expect(result.corrections[0]).toEqual({
      original: "Kmuasta",
      suggested: "Kumusta",
      language: "filipino",
      position: 0,
      confidence: 0.95
    });
  });

  it("returns normalized input", () => {
    const input = "Kmuasta ako.";
    const result = correctTypos(input);

    expect(result.normalized_input).toBe(
      input.normalize("NFC")
    );
  });

  it("handles empty input", () => {
    const result = correctTypos("");

    expect(result.original_input).toBe("");
    expect(result.corrected_input).toBe("");
    expect(result.has_corrections).toBe(false);
    expect(result.correction_count).toBe(0);
  });

  it("handles multiple occurrences", () => {
    const result = correctTypos("teh teh teh");

    expect(result.corrected_input).toBe("the the the");
    expect(result.correction_count).toBe(3);
  });

  it("rejects non-string input", () => {
    expect(() => correctTypos(null)).toThrow(TypeError);
  });

  it("creates a working corrector instance", () => {
    const corrector = createTypoCorrector();
    const result = corrector.correct("Kmuasta!");

    expect(corrector).toBeInstanceOf(TypoCorrector);
    expect(corrector.name).toBe("typo-corrector");
    expect(result.corrected_input).toBe("Kumusta!");
  });

  it("rejects non-string input through the class", () => {
    const corrector = new TypoCorrector();

    expect(() => corrector.correct(null)).toThrow(TypeError);
  });
});


describe("GERSA v3 Typo Corrector — low-confidence safety", () => {
  it("suggests low-confidence corrections without changing user text", () => {
    const result = correctTypos("ge na tayo");

    expect(result.corrected_input).toBe("ge na tayo");
    expect(result.has_corrections).toBe(false);
    expect(result.correction_count).toBe(0);
    expect(result.suggestions).toHaveLength(1);
    expect(result.suggestions[0]).toMatchObject({
      original: "ge",
      suggested: "sige",
      confidence: 0.7
    });
  });
});
