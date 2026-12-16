import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const headers = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");

describe("GERSA Cloudflare Pages security headers", () => {
  it("sets baseline browser security headers without imposing an unverified CSP", () => {
    expect(headers).toContain("X-Content-Type-Options: nosniff");
    expect(headers).toContain("Referrer-Policy: strict-origin-when-cross-origin");
    expect(headers).toContain("X-Frame-Options: DENY");
    expect(headers).toContain("Permissions-Policy: camera=(), microphone=(), geolocation=()");
    expect(headers).toContain("Strict-Transport-Security: max-age=15552000");
    expect(headers).not.toMatch(/Content-Security-Policy/i);
  });

  it("uses immutable caching only for versioned Vite assets", () => {
    expect(headers).toContain("/assets/*");
    expect(headers).toContain("Cache-Control: public, max-age=31536000, immutable");
  });
});
