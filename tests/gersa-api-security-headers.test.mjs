import { describe, expect, it } from "vitest";
import { onRequest } from "../functions/_middleware.js";

async function runMiddleware(path = "/api/chat") {
  return onRequest({
    request: new Request(`https://gersa.example${path}`),
    next: async () => new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    })
  });
}

describe("GERSA Pages Functions security middleware", () => {
  it("adds baseline security headers to function responses", async () => {
    const response = await runMiddleware();
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
    expect(response.headers.get("X-Permitted-Cross-Domain-Policies")).toBe("none");
  });

  it("blocks camera and geolocation while allowing same-origin microphone use", async () => {
    const response = await runMiddleware();
    expect(response.headers.get("Permissions-Policy")).toBe(
      "camera=(), geolocation=(), microphone=(self)"
    );
  });

  it("prevents caching of API responses", async () => {
    const response = await runMiddleware("/api/image");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("preserves the downstream response body and status", async () => {
    const response = await runMiddleware("/api/chat");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });
});
