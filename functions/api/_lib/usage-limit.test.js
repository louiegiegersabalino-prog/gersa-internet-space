import { afterEach, describe, expect, it, vi } from "vitest";
import { enforceUsageLimit } from "./usage-limit.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GERSA AI usage limits", () => {
  it("allows a request when the authenticated quota RPC allows it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([
      { allowed: true, retry_after_seconds: 45 }
    ]));
    vi.stubGlobal("fetch", fetchMock);

    const result = await enforceUsageLimit({
      supabaseUrl: "https://supabase.example",
      token: "member-token",
      anonKey: "public-key",
      action: "image"
    });

    expect(result).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://supabase.example/rest/v1/rpc/consume_ai_usage_limit",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ p_action: "image" })
      })
    );
  });

  it("returns a retryable 429 when a member exceeds their quota", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([
      { allowed: false, retry_after_seconds: 73 }
    ])));

    const response = await enforceUsageLimit({
      supabaseUrl: "https://supabase.example",
      token: "member-token",
      anonKey: "public-key",
      action: "drama"
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("73");
  });

  it("fails closed when the quota service is unavailable or malformed", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({})));

    const response = await enforceUsageLimit({
      supabaseUrl: "https://supabase.example",
      token: "member-token",
      anonKey: "public-key",
      action: "chat"
    });

    expect(response.status).toBe(503);
  });
});
