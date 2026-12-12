import { describe, expect, it } from "vitest";
import { runResearchPipeline } from "./orchestrator.js";

const now = new Date("2026-12-12T00:00:00.000Z");
const search = async ({ query, count }) => ({
  query,
  provider: "mock",
  retrievedAt: now.toISOString(),
  results: [
    {
      title: "Research report",
      url: "https://example.org/report",
      source: "example.org",
      description: "The research team published a report about renewable energy. The report describes changes in energy production and policy."
    }
  ].slice(0, count)
});

describe("GERSA research orchestration", () => {
  it("runs search, source analysis, extraction and candidate matching without verification", async () => {
    const result = await runResearchPipeline({ query: "renewable energy", search, now });
    expect(result.stages.search.status).toBe("completed");
    expect(result.stages.sourceAnalysis.analyzedCount).toBe(1);
    expect(result.claimCandidates.length).toBeGreaterThan(0);
    expect(result.evidenceMatches.every((item) => item.relation === "undetermined")).toBe(true);
    expect(result.reviewRequired).toBe(true);
    expect(result.stages.humanReview.verifiedClaims).toBe(0);
  });

  it("handles empty search results without inventing claims", async () => {
    const result = await runResearchPipeline({
      query: "nothing found",
      now,
      search: async () => ({ results: [], provider: "mock" })
    });
    expect(result.sources).toHaveLength(0);
    expect(result.claimCandidates).toHaveLength(0);
    expect(result.evidenceMatches).toHaveLength(0);
    expect(result.reviewRequired).toBe(true);
  });

  it("rejects invalid query, count, clock and search adapter", async () => {
    await expect(runResearchPipeline({ query: "  ", search, now })).rejects.toThrow("query");
    await expect(runResearchPipeline({ query: "valid", search, now, count: 99 })).rejects.toThrow("count");
    await expect(runResearchPipeline({ query: "valid", search, now: "not-a-date" })).rejects.toThrow("valid Date");
    await expect(runResearchPipeline({ query: "valid", search: true, now })).rejects.toThrow("search must be a function");
  });

  it("rejects malformed adapter output and propagates safe search errors", async () => {
    await expect(runResearchPipeline({
      query: "valid", now, search: async () => ({ results: null })
    })).rejects.toThrow("invalid result set");
    await expect(runResearchPipeline({
      query: "valid", now, search: async () => { throw new Error("Web research is not configured."); }
    })).rejects.toThrow("Web research is not configured");
  });

  it("caps the number of consumed results and claim candidates", async () => {
    const many = Array.from({ length: 20 }, (_, index) => ({
      title: "Report " + index,
      url: "https://example" + index + ".org/report",
      source: "example" + index + ".org",
      description: "This report contains a sufficiently long sentence about the research topic. Another sentence describes the reported findings."
    }));
    const result = await runResearchPipeline({
      query: "bounded research",
      now,
      count: 3,
      search: async () => ({ results: many })
    });
    expect(result.sources).toHaveLength(3);
    expect(result.claimCandidates.length).toBeLessThanOrEqual(100);
  });
});
