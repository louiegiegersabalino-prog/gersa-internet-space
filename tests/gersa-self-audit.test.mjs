import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestGet } from "../functions/api/self-audit.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GERSA Self-Audit runtime endpoint", () => {
  it("requires an authenticated session", async () => {
    const response = await onRequestGet({
      request: new Request("https://gersa.example/api/self-audit"),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-anon-key"
      }
    });
    expect(response.status).toBe(401);
  });

  it("reports runtime configuration without exposing secret values or running paid services", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ id: "member-1" }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await onRequestGet({
      request: new Request("https://gersa.example/api/self-audit", {
        headers: { Authorization: "Bearer valid-session-token" }
      }),
      env: {
        SUPABASE_URL: "https://supabase.example",
        SUPABASE_ANON_KEY: "public-anon-key",
        GEMINI_API_KEY: "do-not-return-this-secret",
        GROQ_API_KEY: "another-secret",
        AI: { run: vi.fn() }
      }
    });

    const result = await response.json();
    const serialized = JSON.stringify(result);
    expect(response.status).toBe(200);
    expect(result.mode).toBe("read-only-runtime");
    expect(result.overall_status).toBe("healthy");
    expect(result.checks.find(check => check.id === "authenticated-session").status).toBe("pass");
    expect(result.checks.find(check => check.id === "ai-providers").detail).toContain("Gemini, Groq");
    expect(result.checks.find(check => check.id === "paid-generation").status).toBe("not_checked");
    expect(serialized).not.toContain("do-not-return-this-secret");
    expect(serialized).not.toContain("another-secret");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not return Supabase configuration details when the server is misconfigured", async () => {
    const response = await onRequestGet({
      request: new Request("https://gersa.example/api/self-audit", {
        headers: { Authorization: "Bearer valid-session-token" }
      }),
      env: {}
    });
    const result = await response.json();
    expect(response.status).toBe(503);
    expect(result.error).not.toContain("SUPABASE_URL");
  });
});
