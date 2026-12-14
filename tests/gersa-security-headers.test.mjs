import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const headers = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");

describe("GERSA static security headers", () => {
  it("prevents MIME sniffing and clickjacking", () => {
    expect(headers).toMatch(/X-Content-Type-Options:\s*nosniff/i);
    expect(headers).toMatch(/X-Frame-Options:\s*DENY/i);
  });

  it("sets a restrictive referrer policy and HSTS", () => {
    expect(headers).toMatch(/Referrer-Policy:\s*strict-origin-when-cross-origin/i);
    expect(headers).toMatch(/Strict-Transport-Security:\s*max-age=31536000/i);
  });

  it("disables unused browser capabilities without blocking microphone access", () => {
    expect(headers).toMatch(/Permissions-Policy:.*camera=\(\)/i);
    expect(headers).toMatch(/Permissions-Policy:.*geolocation=\(\)/i);
    expect(headers).not.toMatch(/microphone=\(\)/i);
  });
});
