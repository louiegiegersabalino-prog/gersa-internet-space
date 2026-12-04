
import { describe, it, expect } from "vitest";

import {
  InputUnderstandingEngine,
  ENGINE_VERSION,
  StructuredUnderstandingObjectSchema,
} from "../src/gersa-input-engine-v2.1.zod4.ts";

describe("GERSA Input Understanding Engine v2.1 Zod 4 Candidate", () => {
  const engine = new InputUnderstandingEngine();

  it("reports engine version 2.1", () => {
    expect(ENGINE_VERSION).toBe("2.1");
  });

  it("classifies a Filipino question", async () => {
    const result = await engine.process("Ano ang GERSA One Brain?");

    expect(result.message_type).toBe("question");
    expect(result.primary_intent).toBe("system");
    expect(result.language.detected_language).toBe("fil");
  });

  it("detects a technical request", async () => {
    const result = await engine.process(
      "Help me implement TypeScript validation."
    );

    expect(result.primary_intent).toBe("technical");
    expect(result.entities.some(
      (entity) => entity.name === "TypeScript"
    )).toBe(true);
  });

  it("detects Taglish input", async () => {
    const result = await engine.process(
      "Please tulungan mo ako gumawa ng bagong system."
    );

    expect(result.language.detected_language).toBe("fil-en");
  });

  it("detects multiple intent candidates", async () => {
    const result = await engine.process(
      "Research and create a roadmap for the GERSA project."
    );

    expect(result.intent_candidates.length).toBeGreaterThan(1);
    expect(result.primary_intent).toBe("research");
  });

  it("detects a planning request in Filipino", async () => {
    const result = await engine.process(
      "Gawin natin ang bagong plano."
    );

    expect(result.primary_intent).toBe("planning");
  });

  it("does not match keywords inside unrelated words", async () => {
    const result = await engine.process(
      "The planet is beautiful."
    );

    expect(result.primary_intent).toBe("general");
  });

  it("asks for clarification when continuation has no context", async () => {
    const result = await engine.process("Ituloy natin");

    expect(result.message_type).toBe("continuation");
    expect(result.needs_user_clarification).toBe(true);
    expect(result.context.unresolved_references.length).toBeGreaterThan(0);
  });

  it("does not ask for clarification when continuation has context", async () => {
    const result = await engine.process("Ituloy natin", {
      context: {
        recentConversationSummary: "We discussed the GERSA test plan.",
      },
    });

    expect(result.needs_user_clarification).toBe(false);
  });

  it("recognizes confirmation when context is supplied", async () => {
    const result = await engine.process("Gawin na natin", {
      context: {
        recentConversationSummary: "We discussed the GERSA test plan.",
      },
    });

    expect(result.message_type).toBe("confirmation");
  });

  it("treats confirmation without context as a request", async () => {
    const result = await engine.process("Gawin na natin");

    expect(result.message_type).toBe("request");
  });

  it("rejects empty input", async () => {
    await expect(engine.process("")).rejects.toThrow(
      "Input cannot be empty."
    );
  });

  it("rejects input exceeding 10,000 characters", async () => {
    await expect(
      engine.process("a".repeat(10001))
    ).rejects.toThrow(
      "Input exceeds the 10,000 character limit."
    );
  });

  it("rejects a conversation summary exceeding 5,000 characters", async () => {
    await expect(
      engine.process("Continue", {
        context: {
          recentConversationSummary: "a".repeat(5001),
        },
      })
    ).rejects.toThrow(
      "Conversation summary exceeds the 5,000 character limit."
    );
  });

  it("returns an object that passes the Zod schema", async () => {
    const result = await engine.process(
      "Please review the GERSA project."
    );

    expect(
      StructuredUnderstandingObjectSchema.safeParse(result).success
    ).toBe(true);
  });
});
