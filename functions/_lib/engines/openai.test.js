import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithOpenAI } from "./openai.js";

afterEach(() => vi.unstubAllGlobals());

describe("GERSA OpenAI conversation context", () => {
  it("sends bounded prior turns before the current user prompt", async () => {
    let body;
    vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
      body = JSON.parse(options.body);
      return Response.json({ choices: [{ message: { content: "Remembered." } }] });
    }));
    await generateWithOpenAI({
      message: "What is the name?",
      env: { OPENAI_API_KEY: "test-key" },
      conversationHistory: [
        { role: "user", content: "My project is GERSA." },
        { role: "assistant", content: "Got it." }
      ]
    });
    expect(body.messages[0]).toMatchObject({ role: "system" });
    expect(body.messages[0].content).toContain("GERSA AI");
    expect(body.messages.slice(1)).toEqual([
      { role: "user", content: "My project is GERSA." },
      { role: "assistant", content: "Got it." },
      { role: "user", content: "What is the name?" }
    ]);
  });
});
