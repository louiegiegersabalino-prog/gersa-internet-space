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

  it("uses the explicitly configured fallback when the primary provider fails", async () => {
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

  it.each(["openai", "anthropic", "claude"])(
    "rejects paid or unapproved provider %s before making a provider request",
    async provider => {
      await expect(runEngine({
        provider, message: "Hi",
        env: { GROQ_API_KEY: "test-key" }
      })).rejects.toThrow("not enabled by the server policy");
      expect(generateWithGemini).not.toHaveBeenCalled();
      expect(generateWithGroq).not.toHaveBeenCalled();
    }
  );

  it.each(["constructor", "toString", "__proto__"])(
    "rejects inherited object property %s as an engine",
    async provider => {
      await expect(runEngine({ provider, message: "Hi", env: {} }))
        .rejects.toThrow("not enabled by the server policy");
      expect(generateWithGemini).not.toHaveBeenCalled();
      expect(generateWithGroq).not.toHaveBeenCalled();
    }
  );

  it("warns and does not use an unapproved configured fallback", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    generateWithGemini.mockRejectedValue(new Error("Gemini HTTP 503"));
    await expect(runEngine({
      provider: "gemini", message: "Hi",
      env: { FALLBACK_AI_PROVIDER: "openai", GROQ_API_KEY: "test-key" }
    })).rejects.toThrow("Gemini HTTP 503");
    expect(generateWithGroq).not.toHaveBeenCalled();
    expect(warning).toHaveBeenCalledWith(
      "[GERSA] Ignoring unsupported configured fallback provider",
      { provider: "openai" }
    );
    warning.mockRestore();
  });
});
