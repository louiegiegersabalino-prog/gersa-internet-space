import { describe, expect, it } from "vitest";
import { synthesizeResearchAnswer } from "./synthesis.js";

describe("GERSA research answer synthesis", () => {
  const evidence = [
    { id: "e1", title: "Official report", publisher: "Example Office", url: "https://example.com/report", publishedAt: "2026-01-10" },
    { id: "e2", title: "Independent analysis", publisher: "Example Journal", url: "https://journal.example/analysis" }
  ];
  it("groups claims by existing status and attaches claim-level citations", () => {
    const result = synthesizeResearchAnswer({
      title: "Research result",
      claims: [
        { id: "c1", text: "A reviewed finding.", status: "verified", evidenceIds: ["e1"] },
        { id: "c2", text: "An uncertain finding.", status: "partially_verified", evidenceIds: ["e2"] },
        { id: "c3", text: "A disputed finding.", status: "contradicted", evidenceIds: ["e1", "e2"] },
        { id: "c4", text: "An old finding.", status: "outdated", evidenceIds: [] }
      ],
      evidence
    });
    expect(result.claims.verified[0].evidenceIds).toEqual(["e1"]);
    expect(result.claims.uncertain).toHaveLength(1);
    expect(result.claims.conflicting).toHaveLength(1);
    expect(result.claims.outdated).toHaveLength(1);
    expect(result.answer).toContain("A reviewed finding. [1]");
    expect(result.answer).toContain("A disputed finding. [1] [2]");
    expect(result.sources).toHaveLength(2);
    expect(result.generatedFromSuppliedEvidenceOnly).toBe(true);
  });
  it("does not invent sources or citations for unknown evidence ids", () => {
    const result = synthesizeResearchAnswer({
      claims: [{ text: "Unverified statement.", status: "unverified", evidenceIds: ["missing"] }],
      evidence
    });
    expect(result.sources).toHaveLength(0);
    expect(result.answer).toContain("No traceable sources");
  });
  it("flags verified claims without citations", () => {
    const result = synthesizeResearchAnswer({ claims: [{ text: "Verified claim.", status: "verified", evidenceIds: [] }], evidence: [] });
    expect(result.claims.verified[0].citationRequired).toBe(true);
  });
  it("rejects malformed claims and unsafe source URLs", () => {
    expect(() => synthesizeResearchAnswer({ claims: [{}], evidence: [] })).toThrow("non-empty text");
    expect(() => synthesizeResearchAnswer({ claims: [], evidence: [{ id: "x", url: "javascript:alert(1)" }] })).toThrow("HTTP(S)");
    expect(() => synthesizeResearchAnswer({ claims: [], evidence: {}, })).toThrow("must be an array");
  });
  it("includes limitations and does not upgrade uncertain statuses", () => {
    const result = synthesizeResearchAnswer({ claims: [{ text: "Not proven.", status: "unverified" }], evidence: [], limitations: ["Only one source was supplied."] });
    expect(result.claims.uncertain[0].status).toBe("unverified");
    expect(result.limitations).toContain("Only one source was supplied.");
  });
});
