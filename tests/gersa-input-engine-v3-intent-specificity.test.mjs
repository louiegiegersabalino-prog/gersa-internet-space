import { describe, expect, it } from "vitest";
import { createIntentAnalyzer } from "../packages/input-understanding-engine/src/v3/analyzers/intent/IntentAnalyzer.ts";

const current = {
  confidence: { intent: 0 },
  uncertainty: { detected: false, reasons: [], types: [] }
};

describe("Input Understanding intent phrase specificity", () => {
  it("prefers the specific planning phrase over the generic creation verb", () => {
    const result = createIntentAnalyzer().analyze("Create a plan", current);
    expect(result.primary_intent).toBe("planning");
    expect(result.needs_user_clarification).toBe(false);
  });

  it("prefers a specific schedule request over the generic creation verb", () => {
    const result = createIntentAnalyzer().analyze("Create a schedule", current);
    expect(result.primary_intent).toBe("planning");
    expect(result.needs_user_clarification).toBe(false);
  });

  it("asks for clarification when planning and drawing are both requested", () => {
    const result = createIntentAnalyzer().analyze(
      "Create a plan and draw a logo",
      current
    );
    expect(result.primary_intent).toBe("unknown");
    expect(result.needs_user_clarification).toBe(true);
    expect(result.clarification.required).toBe(true);
  });

  it("does not mistake one specific planning request for multiple tasks", () => {
    const result = createIntentAnalyzer().analyze("Create a plan", current);
    expect(result.primary_intent).toBe("planning");
    expect(result.needs_user_clarification).toBe(false);
  });

  it("continues to identify an unambiguous Filipino planning request", () => {
    const result = createIntentAnalyzer().analyze("Gumawa ng plano", current);
    expect(result.primary_intent).toBe("planning");
    expect(result.needs_user_clarification).toBe(false);
  });
});
