import { afterEach, describe, expect, it, vi } from "vitest";
import { runEngine } from "../functions/_lib/engines/index.js";

const env = {
  GEMINI_API_KEY: "test-gemini-key",
  GEMINI_MODEL: "gemini-test-model",
  GROQ_API_KEY: "test-groq-key",
  GERSA_ALLOW_PROVIDER_FALLBACK: "true"
};

function geminiError(status, message) {
  return new Response(JSON.stringify({
    error: { message }
  }), {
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

describe("GERSA Gemini fallback routing", () => {
  it("falls back to Groq with the current default model when Gemini is temporarily overloaded", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(
        503,
        "gemini-3.5-flash-lite is currently experiencing high demand"
      ))
      .mockResolvedValueOnce(groqSuccess());
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Gawan mo ako ng AI drama prompt",
      env
    })).resolves.toEqual({
      reply: "GERSA AI fallback reply",
      provider: "groq"
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe(
      "https://api.groq.com/openai/v1/chat/completions"
    );
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).model).toBe(
      "openai/gpt-oss-120b"
    );
  });

  it("falls back to Groq for Gemini HTTP 429 rate limiting", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(429, "Rate limit exceeded"))
      .mockResolvedValueOnce(groqSuccess("Recovered through Groq"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env
    })).resolves.toMatchObject({
      reply: "Recovered through Groq",
      provider: "groq"
    });
  });

  it("retains automatic Groq fallback for the unsupported-location error", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(
        400,
        "User location is not supported for the API use"
      ))
      .mockResolvedValueOnce(groqSuccess());
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env
    })).resolves.toMatchObject({ provider: "groq" });
  });

  it("replaces a retired GROQ_MODEL environment value with the current default", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(
        400,
        "User location is not supported for the API use"
      ))
      .mockResolvedValueOnce(groqSuccess());
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: {
        ...env,
        GROQ_MODEL: "llama-3.3-70b-versatile"
      }
    })).resolves.toMatchObject({ provider: "groq" });

    expect(JSON.parse(fetchMock.mock.calls[1][1].body).model).toBe(
      "openai/gpt-oss-120b"
    );
  });

  it("does not automatically hide unrelated Gemini HTTP 400 errors", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(400, "Invalid request payload")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env
    })).rejects.toThrow("Gemini HTTP 400: Invalid request payload");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps an explicitly configured fallback for other provider errors", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(400, "Invalid request payload"))
      .mockResolvedValueOnce(groqSuccess("Configured fallback reply"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: { ...env, GERSA_ALLOW_PROVIDER_FALLBACK: "true", FALLBACK_AI_PROVIDER: "groq" }
    })).resolves.toMatchObject({
      reply: "Configured fallback reply",
      provider: "groq"
    });
  });
  it("falls back to Groq when Gemini returns HTTP 404 for an unavailable model", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(404, "Model not found"))
      .mockResolvedValueOnce(groqSuccess("Recovered from unavailable Gemini model"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env
    })).resolves.toMatchObject({
      reply: "Recovered from unavailable Gemini model",
      provider: "groq"
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

});
