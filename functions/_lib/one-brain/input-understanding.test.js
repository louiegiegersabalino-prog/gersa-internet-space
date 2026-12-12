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
  it("uses the repository's implemented language and intent analyzers", async () => {
    const createBaseline = (await import("./input-understanding.js")).createBaselineInputUnderstanding;
    const understand = await createBaseline();
    const result = await understand("Gumawa ka ng larawan ng futuristic city.");

    expect(result.primary_intent).toBe("creation");
    expect(result.language.detected_language).toBe("Filipino");
  });
});
