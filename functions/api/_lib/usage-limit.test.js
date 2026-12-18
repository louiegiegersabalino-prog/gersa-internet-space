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
    const body = await response.json();
    expect(body.error).toBe("Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya.");
    expect(body.error).not.toContain("Supabase");
    expect(body.error).not.toContain("Cloudflare");
  });

  it("returns a safe response when the quota network request throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("private upstream details")));
    const response = await enforceUsageLimit({
      supabaseUrl: "https://supabase.example",
      token: "member-token",
      anonKey: "public-key",
      action: "chat"
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya."
    });
  });

  it("does not expose upstream details when quota service rejects a request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      Response.json({ message: "private database detail" }, { status: 500 })
    ));
    const response = await enforceUsageLimit({
      supabaseUrl: "https://supabase.example",
      token: "member-token",
      anonKey: "public-key",
      action: "chat"
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya."
    });
  });
});
