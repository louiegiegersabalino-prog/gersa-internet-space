export const SUPPORTED_CHAT_PROVIDERS = Object.freeze(["gemini", "groq"]);

export function resolveChatProvider({ requestedProvider, defaultProvider = "gemini" } = {}) {
  const hasExplicitProvider = requestedProvider !== undefined &&
    requestedProvider !== null && requestedProvider !== "";

  if (hasExplicitProvider && typeof requestedProvider !== "string") {
    return { ok: false, reason: "invalid_request" };
  }

  const candidate = String(hasExplicitProvider ? requestedProvider : defaultProvider)
    .toLowerCase()
    .trim();

  if (!SUPPORTED_CHAT_PROVIDERS.includes(candidate)) {
    return {
      ok: false,
      reason: hasExplicitProvider ? "unsupported_request" : "unsafe_server_default"
    };
  }

  return { ok: true, provider: candidate };
}

export function isSupportedChatProvider(provider) {
  return typeof provider === "string" &&
    SUPPORTED_CHAT_PROVIDERS.includes(provider.toLowerCase().trim());
}
