import { describe, expect, it, vi } from "vitest";
import { createInputUnderstandingAdapter } from "./input-understanding.js";

const validUnderstanding = {
  primary_intent: "question",
  needs_user_clarification: false,
  clarification: { required: false, questions: [] },
  risk: { human_review_required: false },
  authority: { authorization_required: false }
};

describe("One Brain Input Understanding adapter", () => {
  it("requires the real pipeline and a non-empty reviewed analyzer set", () => {
    expect(() => createInputUnderstandingAdapter()).toThrow(/pipeline/);
    expect(() => createInputUnderstandingAdapter({
      runPipeline: vi.fn(),
      analyzers: []
    })).toThrow(/analyzer/);
  });

  it("passes the message and trusted context fields to the V3 pipeline", async () => {
    const runPipeline = vi.fn(async () => ({
      success: true,
      result: validUnderstanding
    }));
    const analyzers = [{ name: "reviewed-intent-analyzer", analyze: vi.fn() }];
    const understand = createInputUnderstandingAdapter({
      runPipeline,
      analyzers,
      options: { execution_environment: "edge" }
    });

    const result = await understand("Build a plan", {
      sessionId: "session-1",
      projectId: "project-1",
      ignored: "not forwarded"
    });

    expect(result).toBe(validUnderstanding);
    expect(runPipeline).toHaveBeenCalledWith({
      content: "Build a plan",
      session_id: "session-1",
      project_id: "project-1"
    }, analyzers, { execution_environment: "edge" });
  });

  it("does not fabricate intent when the pipeline fails", async () => {
    const understand = createInputUnderstandingAdapter({
      runPipeline: async () => ({
        success: false,
        error: { code: "ANALYSIS_FAILED", message: "internal detail" }
      }),
      analyzers: [{ name: "reviewed-analyzer", analyze: vi.fn() }]
    });

    await expect(understand("Do research")).rejects.toMatchObject({
      code: "INPUT_UNDERSTANDING_FAILED"
    });
  });

  it("rejects incomplete structured output", async () => {
    const understand = createInputUnderstandingAdapter({
      runPipeline: async () => ({ success: true, result: { primary_intent: "question" } }),
      analyzers: [{ name: "reviewed-analyzer", analyze: vi.fn() }]
    });

    await expect(understand("Hello")).rejects.toThrow(/incomplete/);
  });
});

describe("One Brain V3 baseline composition", () => {

  it.each([
    ["English", "Please help me build a plan for my project.", "English"],
    ["Filipino", "Sige, tuloy lang muna at gawin natin ito.", "Filipino"],
    ["Taglish", "Please tulungan mo ako with my project and plan.", "Taglish"]
  ])("detects %s consistently", async (_label, message, expected) => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand(message);
    expect(result.language.detected_language).toBe(expected);
  });

  it("does not force a language label when evidence is insufficient", async () => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand("xyz qqq blorf");
    expect(result.language.detected_language).toBe("unknown");
  });

  it("does not invent an intent for a heavily misspelled request", async () => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand("Mag init karaw ng tubig.");
    expect(result.primary_intent).toBe("unknown");
    expect(result.needs_user_clarification).toBe(true);
  });

  it("recognizes the spaced Filipino greeting variant without asking for clarification", async () => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand("Ka musta ka?");

    expect(result.primary_intent).toBe("question");
    expect(result.needs_user_clarification).toBe(false);
  });

  it.each(["Tuloy lang", "Sige", "Salamat", "Ka musta ka?"])(
    "routes ordinary Filipino conversation without clarification: %s",
    async (message) => {
      const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
      const understand = await createBaseline();
      const result = await understand(message);

      expect(result.primary_intent).toBe("question");
      expect(result.needs_user_clarification).toBe(false);
    }
  );

  it("uses the repository's implemented language and intent analyzers", async () => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand("Gumawa ka ng larawan ng futuristic city.");

    expect(result.primary_intent).toBe("creation");
    expect(result.language.detected_language).toBe("Filipino");
  });
});
