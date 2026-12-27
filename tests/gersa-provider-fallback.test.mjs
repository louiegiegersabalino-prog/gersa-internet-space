import { afterEach, describe, expect, it, vi } from "vitest";
import { runEngine } from "../functions/_lib/engines/index.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA provider fallback", () => {
  it("falls back from a Gemini location rejection to configured Groq", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        error: {
          message: "User location is not supported for the API use."
        }
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{ message: { content: "Ako si GERSA AI. Narito ang sagot." } }]
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }));

    vi.stubGlobal("fetch", fetchMock);

    const result = await runEngine({
      provider: "gemini",
      message: "Kumusta, GERSA?",
      env: {
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key",
        GERSA_ALLOW_PROVIDER_FALLBACK: "true"
      }
    });

    expect(result).toEqual({
      reply: "Ako si GERSA AI. Narito ang sagot.",
      provider: "groq"
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const groqPayload = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(groqPayload.messages[0].role).toBe("system");
    expect(groqPayload.messages[0].content).toContain("You are GERSA AI");
  });

  it("does not silently fall back for unrelated Gemini errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      error: { message: "Invalid API key" }
    }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello",
      env: {
        GEMINI_API_KEY: "test-gemini-key",
        GROQ_API_KEY: "test-groq-key"
      }
    })).rejects.toThrow("Gemini HTTP 400: Invalid API key");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
