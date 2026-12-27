import { describe, expect, it } from "vitest";
import {
  getProviderDefinition,
  getProviderRegistry,
  isProviderConfiguredForAutomaticRouting,
  isProviderEligibleForAutomaticFallback,
  resolveProviderId
} from "./registry.js";
import { classifyProviderFailure, isSafeAutomaticFallbackFailure } from "./router-policy.js";

describe("GERSA provider registry", () => {
  it("reports configuration without exposing secret values", () => {
    const registry = getProviderRegistry({
      GEMINI_API_KEY: "secret-gemini",
      GROQ_API_KEY: "secret-groq",
      OPENAI_API_KEY: ""
    });
    expect(registry.find(item => item.id === "gemini")).toMatchObject({
      configured: true,
      automaticRouting: "primary",
      pricingStatus: "free-tier-availability-varies"
    });
    expect(registry.find(item => item.id === "groq").configured).toBe(true);
    expect(registry.find(item => item.id === "openai").configured).toBe(false);
    expect(JSON.stringify(registry)).not.toContain("secret-");
  });

  it("normalizes the Claude alias and excludes unverified providers from automatic routing", () => {
    expect(resolveProviderId(" CLAUDE ")).toBe("anthropic");
    expect(getProviderDefinition("claude").id).toBe("anthropic");
    expect(getProviderDefinition("openai").pricingStatus).toBe("not-verified-free-or-paid");
    expect(isProviderConfiguredForAutomaticRouting("openai", {
      OPENAI_API_KEY: "configured"
    })).toBe(false);
    expect(isProviderEligibleForAutomaticFallback("openai", {
      OPENAI_API_KEY: "configured"
    })).toBe(false);
  });

  it("marks only configured Groq as a fallback candidate", () => {
    expect(isProviderEligibleForAutomaticFallback("groq", {})).toBe(false);
    expect(isProviderEligibleForAutomaticFallback("groq", {
      GROQ_API_KEY: "configured"
    })).toBe(true);
    expect(isProviderEligibleForAutomaticFallback("gemini", {
      GEMINI_API_KEY: "configured"
    })).toBe(false);
  });
});

describe("GERSA provider failure classification", () => {
  it.each([
    [new Error("Gemini HTTP 429: rate limit"), "rate_limited"],
    [new Error("Gemini HTTP 503: overloaded"), "upstream_unavailable"],
    [new Error("Gemini HTTP 404: model not found"), "model_unavailable"],
    [new Error("Gemini network request failed"), "network_error"],
    [new Error("User location is not supported for the API use"), "region_unavailable"],
    [Object.assign(new Error("Invalid API key"), { statusCode: 401 }), "authentication"],
    [new Error("Gemini HTTP 400: Invalid request payload"), "request_rejected"]
  ])("classifies provider failures", (error, expected) => {
    expect(classifyProviderFailure(error)).toBe(expected);
  });

  it("allows fallback only for recoverable provider failures", () => {
    expect(isSafeAutomaticFallbackFailure(new Error("Gemini HTTP 429"))).toBe(true);
    expect(isSafeAutomaticFallbackFailure(new Error("Gemini HTTP 503"))).toBe(true);
    expect(isSafeAutomaticFallbackFailure(new Error("Gemini network request failed"))).toBe(false);
    expect(isSafeAutomaticFallbackFailure(Object.assign(new Error("Bad key"), {
      statusCode: 401
    }))).toBe(false);
    expect(isSafeAutomaticFallbackFailure(new Error("Invalid request payload"))).toBe(false);
  });
});
