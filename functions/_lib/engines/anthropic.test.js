import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithAnthropic } from "./anthropic.js";

afterEach(() => vi.unstubAllGlobals());

describe("GERSA Anthropic conversation context", () => {
  it("sends bounded prior turns before the current user prompt", async () => {
    let body;
    vi.stubGlobal("fetch", vi.fn(async (_url, options) => {
      body = JSON.parse(options.body);
      return Response.json({ content: [{ type: "text", text: "Remembered." }] });
    }));
    await generateWithAnthropic({
      message: "What is the name?",
      env: { ANTHROPIC_API_KEY: "test-key" },
      conversationHistory: [
        { role: "user", content: "My project is GERSA." },
        { role: "assistant", content: "Got it." }
      ]
    });
    expect(body.system).toContain("GERSA AI");
    expect(body.messages).toEqual([
      { role: "user", content: "My project is GERSA." },
      { role: "assistant", content: "Got it." },
      { role: "user", content: "What is the name?" }
    ]);
  });
});
