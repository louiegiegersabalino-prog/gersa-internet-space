import { describe, expect, it, vi } from "vitest";
import { buildReportOnlyPolicy, onRequest } from "./_middleware.js";

describe("global CSP report-only policy", () => {
  it("allows only the app origin and configured Supabase origin for API connections", () => {
    const policy = buildReportOnlyPolicy({
      SUPABASE_URL: "https://project-ref.supabase.co",
      SUPABASE_ANON_KEY: "public-anon-key"
    });

    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("script-src 'self'");
    expect(policy).toContain("connect-src 'self' https://project-ref.supabase.co");
    expect(policy).toContain("https://images.unsplash.com");
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toContain("*");
    expect(policy).not.toContain("https://generativelanguage.googleapis.com");
    expect(policy).not.toContain("https://api.groq.com");
  });

  it("does not widen sources when Supabase configuration is missing or invalid", () => {
    const missing = buildReportOnlyPolicy({});
    const invalid = buildReportOnlyPolicy({
      SUPABASE_URL: "javascript:alert(1)",
      SUPABASE_ANON_KEY: "public-anon-key"
    });

    expect(missing).toContain("connect-src 'self'");
    expect(invalid).toContain("connect-src 'self'");
    expect(missing).not.toContain("supabase.co");
    expect(invalid).not.toContain("supabase.co");
  });

  it("sets report-only CSP without changing the response status or body", async () => {
    const body = "GERSA preview";
    const response = new Response(body, { status: 200 });
    const next = vi.fn().mockResolvedValue(response);
    const result = await onRequest({
      env: {
        SUPABASE_URL: "https://project-ref.supabase.co",
        SUPABASE_ANON_KEY: "public-anon-key"
      },
      next
    });

    expect(next).toHaveBeenCalledOnce();
    expect(result.status).toBe(200);
    expect(result.headers.get("Content-Security-Policy-Report-Only")).toContain(
      "https://project-ref.supabase.co"
    );
    await expect(result.text()).resolves.toBe(body);
  });
});
