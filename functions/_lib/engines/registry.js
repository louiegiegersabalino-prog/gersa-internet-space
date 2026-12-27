// Metadata only: never store, return, or log provider API-key values.
const PROVIDERS = [
  {
    id: "gemini",
    displayName: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    modelEnv: "GEMINI_MODEL",
    defaultModel: "gemini-3.5-flash-lite",
    capabilities: ["text", "conversation"],
    pricingStatus: "free-tier-availability-varies",
    automaticRouting: "primary"
  },
  {
    id: "groq",
    displayName: "Groq",
    envKey: "GROQ_API_KEY",
    modelEnv: "GROQ_MODEL",
    defaultModel: "openai/gpt-oss-120b",
    capabilities: ["text", "conversation", "json"],
    pricingStatus: "free-tier-availability-varies",
    automaticRouting: "fallback"
  },
  {
    id: "openai",
    displayName: "OpenAI",
    envKey: "OPENAI_API_KEY",
    modelEnv: "OPENAI_MODEL",
    defaultModel: null,
    capabilities: ["text", "conversation"],
    pricingStatus: "not-verified-free-or-paid",
    automaticRouting: "manual-only"
  },
  {
    id: "anthropic",
    displayName: "Anthropic",
    envKey: "ANTHROPIC_API_KEY",
    modelEnv: "ANTHROPIC_MODEL",
    defaultModel: null,
    capabilities: ["text", "conversation"],
    pricingStatus: "not-verified-free-or-paid",
    automaticRouting: "manual-only"
  }
];

const ALIASES = Object.freeze({ claude: "anthropic" });

export function resolveProviderId(provider) {
  const normalized = typeof provider === "string" ? provider.toLowerCase().trim() : "";
  return ALIASES[normalized] || normalized;
}

export function getProviderDefinition(provider) {
  const id = resolveProviderId(provider);
  return PROVIDERS.find(item => item.id === id) || null;
}

/** Return operational metadata only; secret values are never copied. */
export function getProviderRegistry(env = {}) {
  return PROVIDERS.map(item => ({
    id: item.id,
    displayName: item.displayName,
    configured: typeof env[item.envKey] === "string" && env[item.envKey].trim().length > 0,
    model: (typeof env[item.modelEnv] === "string" && env[item.modelEnv].trim()) || item.defaultModel,
    capabilities: [...item.capabilities],
    pricingStatus: item.pricingStatus,
    automaticRouting: item.automaticRouting
  }));
}

export function isProviderConfiguredForAutomaticRouting(provider, env = {}) {
  const definition = getProviderDefinition(provider);
  if (!definition || !["primary", "fallback"].includes(definition.automaticRouting)) return false;
  return typeof env[definition.envKey] === "string" && env[definition.envKey].trim().length > 0;
}

export function isProviderEligibleForAutomaticFallback(provider, env = {}) {
  const definition = getProviderDefinition(provider);
  if (!definition || definition.automaticRouting !== "fallback") return false;
  return typeof env[definition.envKey] === "string" && env[definition.envKey].trim().length > 0;
}
