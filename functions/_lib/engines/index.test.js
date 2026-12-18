import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./gemini.js", () => ({ generateWithGemini: vi.fn() }));
vi.mock("./groq.js", () => ({ generateWithGroq: vi.fn() }));
vi.mock("./openai.js", () => ({ generateWithOpenAI: vi.fn() }));
vi.mock("./anthropic.js", () => ({ generateWithAnthropic: vi.fn() }));

import { generateWithGemini } from "./gemini.js";
import { generateWithGroq } from "./groq.js";
import { runEngine } from "./index.js";

afterEach(() => vi.clearAllMocks());

describe("GERSA provider selection and fallback", () => {
  it("uses the selected provider and returns its actual provider name", async () => {
    generateWithGemini.mockResolvedValue("Gemini answer");
    await expect(runEngine({ provider: "gemini", message: "Hi", env: {} }))
      .resolves.toEqual({ reply: "Gemini answer", provider: "gemini" });
    expect(generateWithGemini).toHaveBeenCalledTimes(1);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("uses the explicitly configured fallback for a recoverable primary-provider failure", async () => {
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 503"));
    generateWithGroq.mockResolvedValue("Groq recovery");
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: { FALLBACK_AI_PROVIDER: "groq", GROQ_API_KEY: "test-key" }
    })).resolves.toEqual({ reply: "Groq recovery", provider: "groq" });
    expect(generateWithGroq).toHaveBeenCalledTimes(1);
  });

  it("automatically falls back to Groq for Gemini transient failures when a Groq key exists", async () => {
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 429"));
    generateWithGroq.mockResolvedValue("Recovered");
    await expect(runEngine({
      provider: "gemini", message: "Hi", env: { GROQ_API_KEY: "test-key" }
    })).resolves.toEqual({ reply: "Recovered", provider: "groq" });
  });

  it("does not automatically fall back when Groq is not configured", async () => {
    const failure = new Error("Gemini HTTP 503");
    generateWithGemini.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "gemini", message: "Hi", env: {}
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("does not silently fall back from an explicitly selected non-Gemini provider", async () => {
    const failure = new Error("OpenAI unavailable");
    const { generateWithOpenAI } = await import("./openai.js");
    generateWithOpenAI.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "openai", message: "Hi",
      env: { GROQ_API_KEY: "test-key" }
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("blocks a paid or unverified provider configured as fallback and uses only Groq for recoverable Gemini errors", async () => {
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 503"));
    generateWithGroq.mockResolvedValue("Free-first recovery");
    const { generateWithOpenAI } = await import("./openai.js");

    await expect(runEngine({
      provider: "gemini",
      message: "Hi",
      env: {
        FALLBACK_AI_PROVIDER: "openai",
        OPENAI_API_KEY: "configured-but-not-approved",
        GROQ_API_KEY: "test-key"
      }
    })).resolves.toEqual({ reply: "Free-first recovery", provider: "groq" });

    expect(generateWithOpenAI).not.toHaveBeenCalled();
    expect(generateWithGroq).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["authentication", "Gemini HTTP 401: Invalid API key"],
    ["forbidden", "Gemini HTTP 403: Forbidden"],
    ["invalid request", "Gemini HTTP 400: Invalid request"]
  ])("does not use a configured Groq fallback for %s failures", async (_label, message) => {
    const failure = new Error(message);
    generateWithGemini.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "gemini",
      message: "Hi",
      env: {
        FALLBACK_AI_PROVIDER: "groq",
        GROQ_API_KEY: "test-key"
      }
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });
});
