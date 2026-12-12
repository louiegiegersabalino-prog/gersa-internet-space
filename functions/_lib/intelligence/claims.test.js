import { describe, expect, it } from "vitest";
import { extractClaimCandidates, matchEvidenceCandidates } from "./claims.js";

describe("GERSA claim extraction and evidence candidate matching", () => {
  it("extracts sentence candidates with exact source offsets and provenance", () => {
    const text = "A short note. The research team published a detailed report in 2026.";
    const claims = extractClaimCandidates(text, {
      sourceId: "source-1",
      sourceUrl: "https://example.com/report"
    });
    expect(claims).toHaveLength(1);
    expect(claims[0]).toMatchObject({
      text: "The research team published a detailed report in 2026.",
      sourceId: "source-1",
      sourceUrl: "https://example.com/report",
      start: 14,
      extractionMethod: "sentence_segmentation",
      reviewStatus: "needs_review"
    });
    expect(text.slice(claims[0].start, claims[0].end)).toBe(claims[0].text);
  });

  it("rejects empty and oversized input", () => {
    expect(() => extractClaimCandidates(" ")).toThrow("non-empty string");
    expect(() => extractClaimCandidates("x".repeat(50001))).toThrow("maximum supported length");
  });

  it("matches lexical evidence candidates without assigning a truth relation", () => {
    const claims = [{ id: "claim-1", text: "The research team published a detailed report in 2026." }];
    const evidence = [{
      id: "evidence-1",
      url: "https://example.com/report",
      title: "Research team report",
      excerpt: "The team published its detailed report during 2026."
    }];
    const matches = matchEvidenceCandidates(claims, evidence, { minSharedTerms: 2 });
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({
      claimId: "claim-1",
      evidenceId: "evidence-1",
      matchType: "lexical_candidate",
      reviewRequired: true,
      relation: "undetermined"
    });
    expect(matches[0].sharedTerms).toEqual(expect.arrayContaining(["research", "team", "published", "detailed", "report", "2026"]));
  });

  it("does not create matches from weak lexical overlap", () => {
    expect(matchEvidenceCandidates(
      [{ id: "c1", text: "A completely unrelated statement about astronomy." }],
      [{ id: "e1", title: "Local weather update", excerpt: "Rain is expected tomorrow." }]
    )).toEqual([]);
  });

  it("validates matcher inputs", () => {
    expect(() => matchEvidenceCandidates({}, [])).toThrow("must be arrays");
    expect(() => matchEvidenceCandidates([], [], { minSharedTerms: 0 })).toThrow("positive integer");
  });
});
