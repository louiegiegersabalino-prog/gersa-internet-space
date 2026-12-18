import { describe, expect, it } from "vitest";
import { isSupportedChatProvider, resolveChatProvider } from "../functions/api/_lib/provider-policy.js";

describe("server-side GERSA chat provider policy", () => {
  it("allows only the currently approved Gemini and Groq providers", () => {
    expect(resolveChatProvider({ requestedProvider: "gemini" })).toEqual({ ok: true, provider: "gemini" });
    expect(resolveChatProvider({ requestedProvider: "GROQ" })).toEqual({ ok: true, provider: "groq" });
    expect(isSupportedChatProvider("gemini")).toBe(true);
    expect(isSupportedChatProvider("groq")).toBe(true);
  });

  it.each(["openai", "anthropic", "claude", "workers-ai", "unknown"])(
    "rejects member-requested provider %s", requestedProvider => {
      expect(resolveChatProvider({ requestedProvider })).toEqual({ ok: false, reason: "unsupported_request" });
    }
  );

  it("uses Gemini or Groq when the server default is approved", () => {
    expect(resolveChatProvider({ defaultProvider: "gemini" })).toEqual({ ok: true, provider: "gemini" });
    expect(resolveChatProvider({ defaultProvider: "groq" })).toEqual({ ok: true, provider: "groq" });
  });

  it("fails closed when a paid provider is configured as the server default", () => {
    expect(resolveChatProvider({ defaultProvider: "openai" })).toEqual({ ok: false, reason: "unsafe_server_default" });
    expect(resolveChatProvider({ defaultProvider: "anthropic" })).toEqual({ ok: false, reason: "unsafe_server_default" });
  });

  it("rejects malformed provider values", () => {
    expect(resolveChatProvider({ requestedProvider: 42 })).toEqual({ ok: false, reason: "invalid_request" });
  });
});
