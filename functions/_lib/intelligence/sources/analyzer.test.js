import { describe, expect, it } from "vitest";
import { analyzeSource, analyzeSourceSet } from "./analyzer.js";

describe("GERSA source analysis", () => {
  const now = new Date("2026-12-12T00:00:00.000Z");

  it("normalizes URL tracking parameters and hostname", () => {
    const result = analyzeSource({
      url: "https://EXAMPLE.com/article/?utm_source=news#section",
      title: "Example",
      publisher: "Example Publisher",
      publishedAt: "2026-12-01T00:00:00.000Z"
    }, { now });

    expect(result.url).toBe("https://example.com/article");
    expect(result.hostname).toBe("example.com");
  });

  it("classifies freshness without guessing missing dates", () => {
    expect(analyzeSource({ url: "https://example.com", publishedAt: null }, { now }).freshness)
      .toBe("unknown");
    expect(analyzeSource({ url: "https://example.com", publishedAt: "2026-12-01" }, { now }).freshness)
      .toBe("recent");
    expect(analyzeSource({ url: "https://example.com", publishedAt: "2025-01-01" }, { now }).freshness)
      .toBe("older");
    expect(analyzeSource({ url: "https://example.com", publishedAt: "2027-01-01" }, { now }).freshness)
      .toBe("future_or_invalid");
  });

  it("reports metadata indicators without claiming credibility", () => {
    const result = analyzeSource({
      url: "http://example.com/story",
      title: "A story",
      publisher: "",
      description: "A summary"
    }, { now });

    expect(result.indicators).toMatchObject({
      secureTransport: false,
      titlePresent: true,
      publisherIdentified: false,
      publicationDateAvailable: false,
      descriptionAvailable: true
    });
    expect(result.metadataCompleteness).toBe(3 / 5);
    expect(result.limitations).toContain(
      "Metadata completeness is not publisher credibility."
    );
  });

  it("rejects unsafe and malformed source URLs", () => {
    expect(() => analyzeSource({ url: "javascript:alert(1)" })).toThrow(
      "Source URL must be a valid HTTP(S) URL"
    );
    expect(() => analyzeSource({ url: "not a url" })).toThrow(
      "Source URL must be a valid HTTP(S) URL"
    );
  });

  it("detects duplicate normalized URLs and groups by hostname", () => {
    const result = analyzeSourceSet([
      { url: "https://example.com/story?utm_campaign=x", title: "Story A" },
      { url: "https://example.com/story", title: "Story A copy" },
      { url: "https://another.example/report", title: "Report" }
    ], { now });

    expect(result.uniqueUrlCount).toBe(2);
    expect(result.sources[0].duplicate).toBe(false);
    expect(result.sources[1].duplicate).toBe(true);
    expect(result.hostnameGroups).toEqual([
      { hostname: "example.com", count: 2 },
      { hostname: "another.example", count: 1 }
    ]);
    expect(result.independenceWarning).toContain("not proof of independent reporting");
  });

  it("rejects a non-array source collection", () => {
    expect(() => analyzeSourceSet(null)).toThrow("sources must be an array");
  });
});
