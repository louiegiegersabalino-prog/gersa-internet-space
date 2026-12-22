import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./gemini.js", () => ({ generateWithGemini: vi.fn() }));
vi.mock("./groq.js", () => ({ generateWithGroq: vi.fn() }));
vi.mock("./openai.js", () => ({ generateWithOpenAI: vi.fn() }));
vi.mock("./anthropic.js", () => ({ generateWithAnthropic: vi.fn() }));

import { generateWithGemini } from "./gemini.js";
import { generateWithGroq } from "./groq.js";
import { generateWithAnthropic } from "./anthropic.js";
import { runEngine } from "./index.js";

afterEach(() => vi.clearAllMocks());

describe("GERSA provider selection and fallback approval", () => {
  it("uses the selected provider and returns its actual provider name", async () => {
    generateWithGemini.mockResolvedValue("Gemini answer");
    await expect(runEngine({ provider: "gemini", message: "Hi", env: {} }))
      .resolves.toEqual({ reply: "Gemini answer", provider: "gemini" });
    expect(generateWithGemini).toHaveBeenCalledTimes(1);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("resolves the claude alias through the canonical Anthropic engine", async () => {
    generateWithAnthropic.mockResolvedValue("Anthropic answer");
    await expect(runEngine({ provider: "claude", message: "Hi", env: {} }))
      .resolves.toEqual({ reply: "Anthropic answer", provider: "claude" });
    expect(generateWithAnthropic).toHaveBeenCalledTimes(1);
  });

  it("does not use a configured fallback unless owner approval is explicit", async () => {
    const failure = new Error("Gemini HTTP 503");
    generateWithGemini.mockRejectedValue(failure);
    generateWithGroq.mockResolvedValue("Groq recovery");
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: { FALLBACK_AI_PROVIDER: "groq", GROQ_API_KEY: "test-key" }
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("does not automatically fall back merely because a Groq key exists", async () => {
    const failure = new Error("Gemini HTTP 429");
    generateWithGemini.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "gemini", message: "Hi", env: { GROQ_API_KEY: "test-key" }
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("allows the approved Groq fallback for a recoverable Gemini failure", async () => {
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 503"));
    generateWithGroq.mockResolvedValue("Approved recovery");
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: {
        GROQ_API_KEY: "test-key",
        GERSA_ALLOW_PROVIDER_FALLBACK: "true"
      }
    })).resolves.toEqual({ reply: "Approved recovery", provider: "groq" });
    expect(generateWithGroq).toHaveBeenCalledTimes(1);
  });

  it("honors an explicitly configured Groq fallback only after approval", async () => {
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 503"));
    generateWithGroq.mockResolvedValue("Configured recovery");
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: {
        FALLBACK_AI_PROVIDER: "groq",
        GROQ_API_KEY: "test-key",
        GERSA_ALLOW_PROVIDER_FALLBACK: "true"
      }
    })).resolves.toEqual({ reply: "Configured recovery", provider: "groq" });
  });

  it("never routes to a paid or cost-unverified provider as automatic fallback", async () => {
    const failure = new Error("Gemini HTTP 503");
    const { generateWithOpenAI } = await import("./openai.js");
    generateWithGemini.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: {
        FALLBACK_AI_PROVIDER: "openai",
        OPENAI_API_KEY: "configured-but-not-approved",
        GERSA_ALLOW_PROVIDER_FALLBACK: "true"
      }
    })).rejects.toBe(failure);
    expect(generateWithOpenAI).not.toHaveBeenCalled();
    expect(generateWithGroq).not.toHaveBeenCalled();
  });

  it("does not silently fall back from an explicitly selected non-Gemini provider", async () => {
    const failure = new Error("OpenAI unavailable");
    const { generateWithOpenAI } = await import("./openai.js");
    generateWithOpenAI.mockRejectedValue(failure);
    await expect(runEngine({
      provider: "openai", message: "Hi",
      env: { GROQ_API_KEY: "test-key", GERSA_ALLOW_PROVIDER_FALLBACK: "true" }
    })).rejects.toBe(failure);
    expect(generateWithGroq).not.toHaveBeenCalled();
  });
});
