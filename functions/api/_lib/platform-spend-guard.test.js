import { describe, expect, it, vi } from "vitest";
import {
  createPlatformSpendGuard,
  parseMonthlyCap,
  PlatformSpendGuardError,
  WORST_CASE_RESERVATIONS
} from "./platform-spend-guard.js";

const base = {
  env: {
    GERSA_SPEND_GUARD_ENABLED: "true",
    GERSA_MONTHLY_SPEND_CAP_USD: "5.00"
  },
  supabaseUrl: "https://project-ref.supabase.co",
  serviceRoleKey: "server-only-secret",
  userId: "member-uuid"
};

describe("platform-wide spend guard", () => {
  it("parses a positive USD cap into integer micro-dollars", () => {
    expect(parseMonthlyCap("5")).toBe(5_000_000);
    expect(parseMonthlyCap("0.000001")).toBe(1);
    expect(parseMonthlyCap("0")).toBeNull();
    expect(parseMonthlyCap("-1")).toBeNull();
    expect(parseMonthlyCap("1.0000001")).toBeNull();
  });

  it("is a no-op when the owner has not enabled the guard", async () => {
    const guard = createPlatformSpendGuard({ env: {}, fetchImpl: vi.fn() });
    await expect(guard({ provider: "gemini", model: "gemini-3.5-flash-lite" }))
      .resolves.toEqual({ enabled: false });
  });

  it("fails closed when enabled without a cap or server secret", async () => {
    const noCap = createPlatformSpendGuard({
      ...base,
      env: { GERSA_SPEND_GUARD_ENABLED: "true" }
    });
    const noSecret = createPlatformSpendGuard({
      ...base,
      serviceRoleKey: ""
    });

    await expect(noCap({ provider: "gemini", model: "gemini-3.5-flash-lite" }))
      .rejects.toMatchObject({ code: "GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED" });
    await expect(noSecret({ provider: "gemini", model: "gemini-3.5-flash-lite" }))
      .rejects.toMatchObject({ code: "GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED" });
  });

  it("reserves the configured worst-case cost through the server-only RPC", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json([{
      allowed: true,
      remaining_micro_usd: 4_950_000
    }]));
    const guard = createPlatformSpendGuard({ ...base, fetchImpl });

    await expect(guard({
      provider: "gemini",
      model: "gemini-3.5-flash-lite",
      capability: "conversation"
    })).resolves.toMatchObject({
      enabled: true,
      reservedMicroUsd: WORST_CASE_RESERVATIONS.gemini.microUsd,
      remainingMicroUsd: 4_950_000
    });

    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://project-ref.supabase.co/rest/v1/rpc/reserve_ai_platform_spend");
    expect(options.headers.Authorization).toBe("Bearer server-only-secret");
    expect(options.body).toContain('"p_reserved_micro_usd":50000');
    expect(options.body).toContain('"p_monthly_cap_micro_usd":5000000');
  });

  it("uses conservative reviewed reservations for Groq and Workers AI", async () => {
    const groqFetch = vi.fn().mockResolvedValue(Response.json([{
      allowed: true, remaining_micro_usd: 4_920_000
    }]));
    const groqGuard = createPlatformSpendGuard({ ...base, fetchImpl: groqFetch });
    await groqGuard({ provider: "groq", model: "openai/gpt-oss-120b", capability: "chat_fallback" });
    expect(JSON.parse(groqFetch.mock.calls[0][1].body).p_reserved_micro_usd).toBe(80_000);

    const imageFetch = vi.fn().mockResolvedValue(Response.json([{
      allowed: true, remaining_micro_usd: 4_998_000
    }]));
    const imageGuard = createPlatformSpendGuard({ ...base, fetchImpl: imageFetch });
    await imageGuard({
      provider: "cloudflare-workers-ai",
      model: "@cf/black-forest-labs/flux-2-klein-4b",
      capability: "image_generation"
    });
    expect(JSON.parse(imageFetch.mock.calls[0][1].body).p_reserved_micro_usd).toBe(2_000);
  });

  it("blocks when the shared monthly ceiling is exhausted", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(Response.json([{
      allowed: false,
      remaining_micro_usd: 10_000
    }]));
    const guard = createPlatformSpendGuard({ ...base, fetchImpl });

    await expect(guard({
      provider: "gemini",
      model: "gemini-3.5-flash-lite"
    })).rejects.toMatchObject({
      code: "GERSA_PLATFORM_SPEND_LIMIT_REACHED",
      statusCode: 429
    });
  });

  it("fails closed for unknown providers or changed models", async () => {
    const fetchImpl = vi.fn();
    const guard = createPlatformSpendGuard({ ...base, fetchImpl });

    await expect(guard({ provider: "brave-search", model: "unknown" }))
      .rejects.toBeInstanceOf(PlatformSpendGuardError);
    await expect(guard({ provider: "gemini", model: "unreviewed-model" }))
      .rejects.toMatchObject({ code: "GERSA_PLATFORM_SPEND_GUARD_UNCONFIGURED" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails closed when the Supabase reservation service is unavailable", async () => {
    const guard = createPlatformSpendGuard({
      ...base,
      fetchImpl: vi.fn().mockRejectedValue(new Error("network unavailable"))
    });

    await expect(guard({
      provider: "cloudflare-workers-ai",
      model: "@cf/black-forest-labs/flux-2-klein-4b"
    })).rejects.toMatchObject({
      code: "GERSA_PLATFORM_SPEND_GUARD_UNAVAILABLE"
    });
  });
});
