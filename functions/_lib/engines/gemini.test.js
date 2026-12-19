import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithGemini } from "./gemini.js";

afterEach(() => vi.unstubAllGlobals());

describe("GERSA Gemini conversation context", () => {
  it("sends prior GERSA turns as stateless interaction steps and appends the current turn once", async () => {
    let requestBody;
    vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
      requestBody = JSON.parse(options.body);
      return Response.json({
        status: "completed",
        steps: [
          { type: "model_output", content: [{ type: "text", text: "I remember." }] }
        ]
      });
    }));

    const answer = await generateWithGemini({
      message: "What is my project called?",
      env: { GEMINI_API_KEY: "test-key", GEMINI_MODEL: "gemini-test" },
      conversationHistory: [
        { role: "user", content: "My project is called GERSA." },
        { role: "assistant", content: "I understand." }
      ]
    });

    expect(answer).toBe("I remember.");
    expect(requestBody.store).toBe(false);
    expect(requestBody.input).toEqual([
      { type: "user_input", content: [{ type: "text", text: "My project is called GERSA." }] },
      { type: "model_output", content: [{ type: "text", text: "I understand." }] },
      { type: "user_input", content: [{ type: "text", text: "What is my project called?" }] }
    ]);
  });
});
