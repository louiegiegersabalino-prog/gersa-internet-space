const MICRO_USD_PER_USD = 1_000_000;

// Reviewed against current published Standard/API pricing on 2026-12-27.
// Gemini 3.5 Flash-Lite: $0.30/M input + $2.50/M output; reserve $0.05
// for a 100k-token input ceiling and 4,096 output tokens.
// Groq GPT-OSS 120B: $0.33/M input + $0.71/M output; reserve $0.08
// for a 100k-token input ceiling and the documented 65,536 output maximum.
// Cloudflare FLUX.2 Klein 4B: $0.001146 per first 1MP output; reserve $0.002.
// These are conservative reservations, not provider invoice reconciliation.
// Review this table whenever a provider changes model or published pricing.
const WORST_CASE_RESERVATIONS = Object.freeze({
  gemini: Object.freeze({
    model: "gemini-3.5-flash-lite",
    microUsd: 50_000
  }),
  groq: Object.freeze({
    model: "openai/gpt-oss-120b",
    microUsd: 80_000
  }),
  "cloudflare-workers-ai": Object.freeze({
    model: "@cf/black-forest-labs/flux-2-klein-4b",
    microUsd: 2_000
  })
});

function parseMonthlyCap(value) {
  if (typeof value !== "string" || !/^\d{1,6}(?:\.\d{1,6})?$/.test(value.trim())) {
    return null;
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const microUsd = Math.round(amount * MICRO_USD_PER_USD);
  return Number.isSafeInteger(microUsd) && microUsd > 0 ? microUsd : null;
}

export class PlatformSpendGuardError extends Error {
  constructor(code, status = 503) {
    super(code === "GERSA_PLATFORM_SPEND_LIMIT_REACHED"
      ? "GERSA's shared monthly AI spending limit has been reached."
      : "GERSA's shared monthly AI spending guard is not configured or unavailable.");
    this.name = "PlatformSpendGuardError";
    this.code = code;
    this.statusCode = status;
  }
}

/**
 * Creates a platform-wide worst-case reservation guard.
 * Disabled unless explicitly enabled. When enabled, missing cap/secret and
 * unknown provider/model combinations fail closed before external inference.
 */
export function createPlatformSpendGuard({
  env,
  supabaseUrl,
  serviceRoleKey,
  userId,
  fetchImpl = fetch
} = {}) {
  if (env?.GERSA_SPEND_GUARD_ENABLED !== "true") {
    return async () => ({ enabled: false });
  }

  const monthlyCapMicroUsd = parseMonthlyCap(env?.GERSA_MONTHLY_SPEND_CAP_USD);
  if (
    !monthlyCapMicroUsd ||
    typeof supabaseUrl !== "string" ||
    !supabaseUrl.trim() ||
    typeof serviceRoleKey !== "string" ||
    !serviceRoleKey.trim() ||
    typeof userId !== "string" ||
    !userId.trim()
  ) {
    return async () => {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED");
    };
  }

  return async ({ provider, model, capability = "unknown" } = {}) => {
    const policy = WORST_CASE_RESERVATIONS[provider];
    if (!policy || model !== policy.model) {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED");
    }

    let response;
    try {
      response = await fetchImpl(
        `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/rpc/reserve_ai_platform_spend`,
        {
          method: "POST",
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            p_user_id: userId,
            p_capability: String(capability).slice(0, 80),
            p_provider: provider,
            p_model: model,
            p_reserved_micro_usd: policy.microUsd,
            p_monthly_cap_micro_usd: monthlyCapMicroUsd
          })
        }
      );
    } catch {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNAVAILABLE");
    }

    if (!response.ok) {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNAVAILABLE");
    }

    let result;
    try {
      result = await response.json();
    } catch {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNAVAILABLE");
    }

    const row = Array.isArray(result) ? result[0] : null;
    if (!row || typeof row.allowed !== "boolean") {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_GUARD_UNAVAILABLE");
    }
    if (!row.allowed) {
      throw new PlatformSpendGuardError("GERSA_PLATFORM_SPEND_LIMIT_REACHED", 429);
    }

    return {
      enabled: true,
      reservedMicroUsd: policy.microUsd,
      remainingMicroUsd: Number.isSafeInteger(row.remaining_micro_usd)
        ? row.remaining_micro_usd
        : null
    };
  };
}

export { WORST_CASE_RESERVATIONS, parseMonthlyCap };
