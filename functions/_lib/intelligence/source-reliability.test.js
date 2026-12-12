import { describe, expect, it } from "vitest";
import { assessSourceReliability, compareReviewedEvidenceAcrossSources } from "./source-reliability.js";

describe("GERSA source reliability metadata analysis", () => {
  it("groups repeated titles and exact long excerpts as review leads", () => {
    const result = assessSourceReliability([
      { id: "a", url: "https://one.example/a", title: "Shared report", excerpt: "The same detailed report text is repeated across several sources and this sentence is deliberately long enough to be considered a useful exact content fingerprint." },
      { id: "b", url: "https://two.example/b", title: "Shared report", excerpt: "The same detailed report text is repeated across several sources and this sentence is deliberately long enough to be considered a useful exact content fingerprint." }
    ]);
    expect(result.duplicateTitleGroups).toHaveLength(1);
    expect(result.possibleSyndicationGroups).toHaveLength(1);
    expect(result.warnings.some((x) => x.includes("require human review"))).toBe(true);
  });
  it("uses only explicitly provided publisher and ownership metadata", () => {
    const result = assessSourceReliability([
      { id: "a", url: "https://one.example/a", publisher: "News Group", publisherId: "group-1", sourceType: "primary" },
      { id: "b", url: "https://two.example/b", publisher: "News Group", publisherId: "group-1" }
    ]);
    expect(result.sources[0].publisherLabelGroup).toEqual(["a", "b"]);
    expect(result.sources[1].declaredOwnershipGroup).toBe("group 1");
    expect(result.sources[0].sourceType).toBe("primary");
    expect(result.sources[1].sourceType).toBe("unclassified");
  });
  it("does not infer ownership from different domains or calculate a credibility score", () => {
    const result = assessSourceReliability([
      { id: "a", url: "https://one.example/a" },
      { id: "b", url: "https://two.example/b" }
    ]);
    expect(result.sources[0].declaredOwnershipGroup).toBeNull();
    expect(result.sources[1].declaredOwnershipGroup).toBeNull();
    expect("score" in result.sources[0]).toBe(false);
  });
  it("rejects invalid URLs and malformed records", () => {
    expect(() => assessSourceReliability([{}])).toThrow("id");
    expect(() => assessSourceReliability([{ id: "x", url: "javascript:bad" }])).toThrow("HTTP(S)");
    expect(() => assessSourceReliability({})).toThrow("array");
  });
});

describe("GERSA cross-source reviewed evidence comparison", () => {
  const evidence = [
    { id: "e1", url: "https://one.example/a", relation: "supports" },
    { id: "e2", url: "https://two.example/b", relation: "supports" },
    { id: "e3", url: "https://three.example/c", relation: "contradicts" }
  ];
  it("summarizes reviewed support and contradiction by hostname without inferring truth", () => {
    const [result] = compareReviewedEvidenceAcrossSources({
      claims: [{ id: "c1", text: "A claim.", evidenceIds: ["e1", "e2", "e3"] }],
      evidence
    });
    expect(result.reviewedSignal).toBe("mixed");
    expect(result.supportingHostnames).toHaveLength(2);
    expect(result.contradictingHostnames).toEqual(["three.example"]);
    expect(result.independentSourcesEstablished).toBe(false);
    expect(result.reviewRequired).toBe(true);
  });
  it("rejects unreviewed relation values and invalid evidence URLs", () => {
    expect(() => compareReviewedEvidenceAcrossSources({ claims: [], evidence: [{ id: "x", url: "https://x.example", relation: "undetermined" }] })).toThrow("pre-reviewed");
    expect(() => compareReviewedEvidenceAcrossSources({ claims: [], evidence: [{ id: "x", url: "file:///tmp/x", relation: "supports" }] })).toThrow("HTTP(S)");
  });
});
