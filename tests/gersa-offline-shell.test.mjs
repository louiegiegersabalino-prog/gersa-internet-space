import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../public/service-worker.js", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../public/manifest.webmanifest", import.meta.url), "utf8"));
const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const entry = readFileSync(new URL("../src/main.jsx", import.meta.url), "utf8");

describe("GERSA offline app shell", () => {
  it("declares a standalone installable workspace manifest", () => {
    expect(manifest.name).toBe("GERSA Internet Space");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.some(icon => icon.src === "/favicon.svg")).toBe(true);
    expect(index).toContain('rel="manifest"');
  });

  it("registers the service worker only in production", () => {
    expect(entry).toContain('import.meta.env.PROD && "serviceWorker" in navigator');
    expect(entry).toContain('register("/service-worker.js")');
  });

  it("never intercepts API, auth, cross-origin or non-GET requests for offline caching", () => {
    expect(worker).toContain('request.method !== "GET"');
    expect(worker).toContain("url.origin !== self.location.origin");
    expect(worker).toContain('url.pathname.startsWith("/api/")');
    expect(worker).toContain('url.pathname.startsWith("/auth/")');
  });

  it("caches only the public app shell and static assets, not private application data", () => {
    expect(worker).toContain('const SHELL_URLS = ["/", "/favicon.svg", "/manifest.webmanifest"]');
    expect(worker).toContain('url.pathname.startsWith("/assets/")');
    expect(worker).toContain('url.pathname === "/manifest.webmanifest"');
    expect(worker).toContain('cache.put("/", response.clone())');
    expect(worker).not.toContain("caches.match(request) ||");
  });
});
