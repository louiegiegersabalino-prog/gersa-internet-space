import { afterEach, describe, expect, it, vi } from "vitest";
import { runEngine } from "../functions/_lib/engines/index.js";

const env = {
  GEMINI_API_KEY: "test-gemini-key",
  GEMINI_MODEL: "gemini-test-model",
  GROQ_API_KEY: "test-groq-key"
};

function geminiError(status, message) {
  return new Response(JSON.stringify({ error: { message } }), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

function groqSuccess(reply = "GERSA AI fallback reply") {
  return new Response(JSON.stringify({
    choices: [{ message: { content: reply } }]
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA Gemini fallback routing approval gate", () => {
  it("does not fall back merely because a Groq API key exists", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(503, "Gemini is temporarily overloaded")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env
    })).rejects.toThrow("Gemini HTTP 503");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not use even an explicitly configured fallback without owner approval", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(400, "Invalid request payload")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: { ...env, FALLBACK_AI_PROVIDER: "groq" }
    })).rejects.toThrow("Gemini HTTP 400");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uses Groq for a recoverable Gemini failure only after explicit server-side approval", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(503, "Gemini temporarily overloaded"))
      .mockResolvedValueOnce(groqSuccess("Approved fallback"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: { ...env, GERSA_ALLOW_PROVIDER_FALLBACK: "true" }
    })).resolves.toEqual({
      reply: "Approved fallback",
      provider: "groq"
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps a configured fallback behind the same approval gate", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(503, "Gemini temporarily overloaded"))
      .mockResolvedValueOnce(groqSuccess("Configured and approved"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: {
        ...env,
        FALLBACK_AI_PROVIDER: "groq",
        GERSA_ALLOW_PROVIDER_FALLBACK: "true"
      }
    })).resolves.toMatchObject({
      reply: "Configured and approved",
      provider: "groq"
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not automatically fall back on unrelated Gemini HTTP 400 errors even after approval", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(400, "Invalid request payload")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: { ...env, GERSA_ALLOW_PROVIDER_FALLBACK: "true" }
    })).rejects.toThrow("Gemini HTTP 400");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not fall back from an explicitly selected non-Gemini provider by default", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("OpenAI network failure"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "openai",
      message: "Hello GERSA",
      env
    })).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(0);
  });
});
