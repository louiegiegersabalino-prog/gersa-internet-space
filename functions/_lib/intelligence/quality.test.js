import { describe, expect, it } from "vitest";
import { assessResearchQuality } from "./quality.js";

const now = new Date("2026-12-12T00:00:00.000Z");
const sources = [
  { id: "a", url: "https://alpha.example/report", publishedAt: "2026-11-20", relation: "supports" },
  { id: "b", url: "https://beta.example/report", publishedAt: "2026-10-15", relation: "supports" }
];

describe("GERSA research quality assessment", () => {
  it("returns high only for fully reviewed, cited claims with fresh dated sources and no recorded conflicts", () => {
    const result = assessResearchQuality({
      now, evidence: sources,
      claims: [
        { id: "c1", text: "Finding one.", status: "verified", evidenceIds: ["a"] },
        { id: "c2", text: "Finding two.", status: "verified", evidenceIds: ["b"] }
      ]
    });
    expect(result.confidence).toBe("high");
    expect(result.coverage.ratio).toBe(1);
    expect(result.sources.hostnameCount).toBe(2);
  });
  it("caps confidence when claims are unreviewed, uncited, or contradictory", () => {
    const result = assessResearchQuality({
      now, evidence: [...sources, { id: "c", url: "https://gamma.example/other", publishedAt: "2026-11-01", relation: "contradicts" }],
      claims: [
        { text: "Reviewed.", status: "verified", evidenceIds: ["a"] },
        { text: "Not reviewed.", status: "unverified", evidenceIds: ["b", "c"] },
        { text: "No citation.", status: "partially_verified", evidenceIds: [] }
      ]
    });
    expect(result.confidence).not.toBe("high");
    expect(result.review.claimsWithContradictions).toBe(1);
    expect(result.coverage.claimsWithoutCitations).toBe(1);
  });
  it("warns about missing dates and old sources", () => {
    const result = assessResearchQuality({
      now,
      evidence: [
        { id: "old", url: "https://old.example/a", publishedAt: "2020-01-01" },
        { id: "unknown", url: "https://unknown.example/b" }
      ],
      claims: [{ text: "Finding.", status: "verified", evidenceIds: ["old", "unknown"] }]
    });
    expect(result.sources.staleSources).toBe(1);
    expect(result.warnings.some((warning) => warning.includes("no valid publication date"))).toBe(true);
    expect(result.confidence).toBe("medium");
  });
  it("does not mistake two URLs on one hostname for source diversity", () => {
    const result = assessResearchQuality({
      now,
      evidence: [
        { id: "a", url: "https://same.example/a", publishedAt: "2026-11-01" },
        { id: "b", url: "https://same.example/b", publishedAt: "2026-11-02" }
      ],
      claims: [{ text: "Finding.", status: "verified", evidenceIds: ["a", "b"] }]
    });
    expect(result.sources.hostnameCount).toBe(1);
    expect(result.confidence).toBe("medium");
  });
  it("handles empty inputs conservatively and validates malformed data", () => {
    expect(assessResearchQuality({ claims: [], evidence: [], now }).confidence).toBe("low");
    expect(() => assessResearchQuality({ claims: {}, evidence: [] })).toThrow("claims must be an array");
    expect(() => assessResearchQuality({ claims: [], evidence: [{ id: "x", url: "javascript:bad" }] })).toThrow("HTTP(S)");
    expect(() => assessResearchQuality({ claims: [{ text: "x", status: "unknown" }], evidence: [] })).toThrow("Unsupported claim status");
  });
});
