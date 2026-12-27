import { describe, expect, it } from "vitest";
import { resolveChatProvider, isSupportedChatProvider } from "./provider-policy.js";

describe("member chat provider policy", () => {
  it("allows Gemini and Groq only", () => {
    expect(resolveChatProvider({ requestedProvider: "gemini" })).toEqual({ ok: true, provider: "gemini" });
    expect(resolveChatProvider({ requestedProvider: "groq" })).toEqual({ ok: true, provider: "groq" });
    expect(isSupportedChatProvider("GEMINI")).toBe(true);
    expect(isSupportedChatProvider("openai")).toBe(false);
    expect(isSupportedChatProvider("anthropic")).toBe(false);
  });

  it("uses Gemini as the safe default", () => {
    expect(resolveChatProvider({})).toEqual({ ok: true, provider: "gemini" });
  });

  it("rejects unsupported explicit providers and unsafe server defaults", () => {
    expect(resolveChatProvider({ requestedProvider: "openai" })).toEqual({
      ok: false,
      reason: "unsupported_request"
    });
    expect(resolveChatProvider({ defaultProvider: "anthropic" })).toEqual({
      ok: false,
      reason: "unsafe_server_default"
    });
  });

  it("rejects non-string explicit provider values", () => {
    expect(resolveChatProvider({ requestedProvider: 42 })).toEqual({
      ok: false,
      reason: "invalid_request"
    });
  });
});
