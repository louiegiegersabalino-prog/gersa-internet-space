import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "../functions/api/_middleware.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const env = {
  SUPABASE_URL: "https://supabase.example",
  SUPABASE_ANON_KEY: "public-anon-key"
};

function context(path = "/api/self-audit", token = "valid-token") {
  return {
    request: new Request(`https://gersa.example${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }),
    env,
    next: vi.fn(() => new Response("next", { status: 200 }))
  };
}

function expectApiSecurityHeaders(response) {
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(response.headers.get("X-Frame-Options")).toBe("DENY");
  expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  expect(response.headers.get("Permissions-Policy")).toBe("camera=(), microphone=(self), geolocation=()");
  expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
}

describe("GERSA API security middleware", () => {
  it("adds security and no-store headers to unrelated API routes without changing authorization", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const ctx = context("/api/chat", "");
    const response = await onRequest(ctx);
    expect(response.status).toBe(200);
    expect(ctx.next).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
    expectApiSecurityHeaders(response);
  });

  it("allows a verified server-managed admin role and adds security headers", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({
      id: "admin-user",
      app_metadata: { role: "admin" },
      user_metadata: { role: "member" }
    })));
    const ctx = context();
    const response = await onRequest(ctx);
    expect(response.status).toBe(200);
    expect(ctx.next).toHaveBeenCalledTimes(1);
    expectApiSecurityHeaders(response);
  });

  it("denies ordinary members on a trailing-slash endpoint path", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({
      id: "member-user",
      app_metadata: { role: "member" }
    })));
    const ctx = context("/api/self-audit/", "valid-token");
    const response = await onRequest(ctx);
    expect(response.status).toBe(404);
    expect(ctx.next).not.toHaveBeenCalled();
    expectApiSecurityHeaders(response);
  });

  it("denies a member even when editable user metadata claims admin", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({
      id: "member-user",
      app_metadata: { role: "member" },
      user_metadata: { role: "admin" }
    })));
    const ctx = context();
    const response = await onRequest(ctx);
    expect(response.status).toBe(404);
    expect(ctx.next).not.toHaveBeenCalled();
    expectApiSecurityHeaders(response);
  });

  it("denies users with missing or unknown server-managed roles", async () => {
    for (const user of [{ id: "unknown" }, { id: "curator", app_metadata: { role: "curator" } }]) {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json(user)));
      const ctx = context();
      const response = await onRequest(ctx);
      expect(response.status).toBe(404);
      expect(ctx.next).not.toHaveBeenCalled();
      expectApiSecurityHeaders(response);
      vi.unstubAllGlobals();
    }
  });

  it("denies requests without a bearer token before contacting Supabase", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const ctx = context("/api/self-audit", "");
    const response = await onRequest(ctx);
    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(ctx.next).not.toHaveBeenCalled();
    expectApiSecurityHeaders(response);
  });

  it("fails closed when Supabase runtime configuration is unavailable", async () => {
    const ctx = { ...context(), env: {} };
    const response = await onRequest(ctx);
    expect(response.status).toBe(503);
    expect(ctx.next).not.toHaveBeenCalled();
    expectApiSecurityHeaders(response);
  });
});
