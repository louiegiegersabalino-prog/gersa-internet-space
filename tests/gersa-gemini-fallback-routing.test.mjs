import { afterEach, describe, expect, it, vi } from "vitest";
import { runEngine } from "../functions/_lib/engines/index.js";

const baseEnv = {
  GEMINI_API_KEY: "test-gemini-key",
  GEMINI_MODEL: "gemini-test-model",
  GROQ_API_KEY: "test-groq-key"
};
const approvedEnv = {
  ...baseEnv,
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

describe("GERSA Gemini fallback approval policy", () => {
  it("does not fall back merely because a Groq key exists", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(geminiError(
      503,
      "gemini-3.5-flash-lite is currently experiencing high demand"
    ));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Gawan mo ako ng AI drama prompt",
      env: baseEnv
    })).rejects.toThrow(/Gemini HTTP 503/);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to Groq only when the owner approval flag is enabled for a recoverable 503", async () => {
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
      env: approvedEnv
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

  it.each([
    [429, "Rate limit exceeded"],
    [404, "Model not found"],
    [400, "User location is not supported for the API use"]
  ])("uses approved Groq fallback for recoverable Gemini failure %s", async (status, message) => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(status, message))
      .mockResolvedValueOnce(groqSuccess("Approved recovery"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: approvedEnv
    })).resolves.toMatchObject({
      reply: "Approved recovery",
      provider: "groq"
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry an ambiguous network failure through Groq even when fallback is approved", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("Gemini network request failed"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: approvedEnv
    })).rejects.toThrow("Gemini network request failed");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not fall back for unrelated Gemini request errors even when approved", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(400, "Invalid request payload")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: approvedEnv
    })).rejects.toThrow("Gemini HTTP 400: Invalid request payload");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ignores a configured paid provider as a fallback target", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(503, "Temporary service failure")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: {
        ...approvedEnv,
        FALLBACK_AI_PROVIDER: "openai",
        OPENAI_API_KEY: "configured-but-not-approved"
      }
    })).rejects.toThrow(/Gemini HTTP 503/);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uses an explicitly configured Groq fallback only after owner approval", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(geminiError(503, "Temporary service failure"))
      .mockResolvedValueOnce(groqSuccess("Configured approved fallback"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: {
        ...approvedEnv,
        FALLBACK_AI_PROVIDER: "groq"
      }
    })).resolves.toMatchObject({
      reply: "Configured approved fallback",
      provider: "groq"
    });
  });

  it("does not use an explicitly configured Groq fallback without owner approval", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      geminiError(503, "Temporary service failure")
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(runEngine({
      provider: "gemini",
      message: "Hello GERSA",
      env: {
        ...baseEnv,
        FALLBACK_AI_PROVIDER: "groq"
      }
    })).rejects.toThrow(/Gemini HTTP 503/);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
