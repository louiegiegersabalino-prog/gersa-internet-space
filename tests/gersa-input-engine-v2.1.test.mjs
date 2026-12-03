
import { describe, it, expect } from "vitest";
import {
  InputUnderstandingEngine,
  ENGINE_VERSION,
  StructuredUnderstandingObjectSchema,
} from "../src/gersa-input-engine-v2.1.ts";

describe("GERSA Input Understanding Engine v2.1", () => {
  const engine = new InputUnderstandingEngine();

  it("should report the correct engine version", () => {
    expect(ENGINE_VERSION).toBe("2.1");
  });

  it("should process a normal question", async () => {
    const result = await engine.process(
      "Ano ang GERSA One Brain?"
    );

    expect(result.message_type).toBe("question");
    expect(result.primary_intent).toBe("system");
    expect(result.version).toBe("2.1");
  });

  it("should detect a technical request", async () => {
    const result = await engine.process(
      "Help me implement TypeScript validation."
    );

    expect(result.primary_intent).toBe("technical");
    expect(result.entities.some(
      entity => entity.name === "TypeScript"
    )).toBe(true);
  });

  it("should detect Filipino language", async () => {
    const result = await engine.process(
      "Gawin natin ang bagong plano."
    );

    expect(result.language.detected_language).toBe("fil");
  });

  it("should detect multiple intents", async () => {
    const result = await engine.process(
      "Research and create a roadmap for the GERSA project."
    );

    expect(result.intent_candidates.length).toBeGreaterThan(1);
    expect(result.primary_intent).toBe("research");
  });

  it("should request clarification for an unresolved follow-up", async () => {
    const result = await engine.process("Ituloy natin");

    expect(result.needs_user_clarification).toBe(true);
    expect(result.context.unresolved_references.length).toBeGreaterThan(0);
  });

  it("should recognize confirmation when context is supplied", async () => {
    const result = await engine.process("Gawin na natin", {
      context: {
        recentConversationSummary: "We discussed the GERSA test plan.",
      },
    });

    expect(result.message_type).toBe("confirmation");
  });

  it("should reject empty input", async () => {
    await expect(engine.process("")).rejects.toThrow(
      "Input cannot be empty."
    );
  });

  it("should reject input exceeding 10,000 characters", async () => {
    await expect(
      engine.process("a".repeat(10001))
    ).rejects.toThrow("Input exceeds the 10,000 character limit.");
  });

  it("should produce an output that passes its Zod schema", async () => {
    const result = await engine.process(
      "Please review the GERSA project."
    );

    expect(
      StructuredUnderstandingObjectSchema.safeParse(result).success
    ).toBe(true);
  });
});
