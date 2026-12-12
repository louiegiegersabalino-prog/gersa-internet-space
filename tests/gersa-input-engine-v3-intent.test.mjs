import { describe, expect, it } from "vitest";
import { runInputUnderstandingPipeline } from "../packages/input-understanding-engine/src/v3/core/pipeline.ts";
import { createIntentAnalyzer } from "../packages/input-understanding-engine/src/v3/analyzers/intent/IntentAnalyzer.ts";

describe("GERSA V3 conservative intent analyzer", () => {
  const analyzer = createIntentAnalyzer();

  it("recognizes common greetings as conversational assistance", async () => {
    const result = await runInputUnderstandingPipeline(
      { content: "hello gersa" },
      [analyzer]
    );
    expect(result.success).toBe(true);
    expect(result.result.primary_intent).toBe("assistance");
    expect(result.result.needs_user_clarification).toBe(false);
  });

  it("recognizes clear research requests", async () => {
    const result = await runInputUnderstandingPipeline(
      { content: "Please research this topic and find sources." },
      [analyzer]
    );
    expect(result.success).toBe(true);
    expect(result.result.primary_intent).toBe("research");
    expect(result.result.needs_user_clarification).toBe(false);
  });

  it("recognizes clear Filipino creation requests", async () => {
    const result = await runInputUnderstandingPipeline(
      { content: "Gumawa ka ng larawan ng futuristic city." },
      [analyzer]
    );
    expect(result.success).toBe(true);
    expect(result.result.primary_intent).toBe("creation");
  });

  it("recognizes direct image and visual-design requests", async () => {
    for (const content of [
      "Make an image of a mountain.",
      "Draw a cat.",
      "Sketch a simple house.",
      "Create calligraphy lettering."
    ]) {
      const result = await runInputUnderstandingPipeline({ content }, [analyzer]);
      expect(result.success).toBe(true);
      expect(result.result.primary_intent).toBe("creation");
      expect(result.result.needs_user_clarification).toBe(false);
    }
  });

  it("does not guess when the intent has no clear phrase evidence", async () => {
    const result = await runInputUnderstandingPipeline(
      { content: "The blue one from yesterday." },
      [analyzer]
    );
    expect(result.success).toBe(true);
    expect(result.result.primary_intent).toBe("unknown");
    expect(result.result.needs_user_clarification).toBe(true);
  });

  it("asks for clarification when competing intent signals tie", async () => {
    const result = await runInputUnderstandingPipeline(
      { content: "Research this and create a plan." },
      [analyzer]
    );
    expect(result.success).toBe(true);
    expect(result.result.primary_intent).toBe("unknown");
    expect(result.result.needs_user_clarification).toBe(true);
  });
});
