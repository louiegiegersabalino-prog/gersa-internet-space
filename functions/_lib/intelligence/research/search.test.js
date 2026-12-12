import { describe, expect, it, vi } from "vitest";
import { ResearchSearchError, searchWeb } from "./search.js";

describe("GERSA web research search adapter", () => {
  it("requires a non-empty query", async () => {
    await expect(searchWeb({ query: "  ", env: { BRAVE_SEARCH_API_KEY: "test" } }))
      .rejects.toMatchObject({ code: "INVALID_QUERY" });
  });

  it("requires a configured server-side API key", async () => {
    await expect(searchWeb({ query: "GERSA AI", env: {} }))
      .rejects.toMatchObject({ code: "SEARCH_NOT_CONFIGURED" });
  });

  it("validates result count", async () => {
    await expect(searchWeb({
      query: "GERSA AI",
      env: { BRAVE_SEARCH_API_KEY: "test" },
      count: 99
    })).rejects.toMatchObject({ code: "INVALID_COUNT" });
  });

  it("calls the fixed provider endpoint and normalizes safe results", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        web: {
          results: [
            {
              title: "  Official documentation ",
              url: "https://docs.example.com/guide",
              description: "  Documentation excerpt  ",
              page_age: "2026-12-01"
            },
            {
              title: "Unsafe protocol",
              url: "javascript:alert(1)",
              description: "Must be discarded"
            },
            {
              title: "",
              url: "https://example.com/no-title"
            }
          ]
        }
      })
    });

    const result = await searchWeb({
      query: "  GERSA research  ",
      env: { BRAVE_SEARCH_API_KEY: "secret-test-key" },
      count: 3,
      fetchImpl
    });

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [requestUrl, options] = fetchImpl.mock.calls[0];
    expect(new URL(requestUrl).origin).toBe("https://api.search.brave.com");
    expect(new URL(requestUrl).searchParams.get("q")).toBe("GERSA research");
    expect(options.headers["X-Subscription-Token"]).toBe("secret-test-key");
    expect(result.provider).toBe("brave");
    expect(result.resultCount).toBe(1);
    expect(result.results[0]).toMatchObject({
      title: "Official documentation",
      source: "docs.example.com",
      description: "Documentation excerpt"
    });
    expect(result.results[0].url).toBe("https://docs.example.com/guide");
  });

  it("does not expose provider response details on HTTP failure", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    await expect(searchWeb({
      query: "GERSA",
      env: { BRAVE_SEARCH_API_KEY: "secret" },
      fetchImpl
    })).rejects.toEqual(expect.objectContaining({
      name: "ResearchSearchError",
      code: "SEARCH_PROVIDER_ERROR",
      message: "The web research service returned an error."
    }));
  });

  it("maps network failures to a safe error", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("private network detail"));
    await expect(searchWeb({
      query: "GERSA",
      env: { BRAVE_SEARCH_API_KEY: "secret" },
      fetchImpl
    })).rejects.toBeInstanceOf(ResearchSearchError);
  });
});
