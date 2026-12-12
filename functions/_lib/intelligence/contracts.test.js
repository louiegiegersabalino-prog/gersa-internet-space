import { describe, expect, it } from "vitest";
import {
  createClaim,
  createEvidence,
  createVerificationResult,
  summarizeClaimEvidence
} from "./contracts.js";

describe("GERSA intelligence contracts", () => {
  it("creates claims as unverified by default", () => {
    expect(createClaim({ id: "claim-1", text: "A testable statement." })).toEqual({
      id: "claim-1",
      text: "A testable statement.",
      status: "unverified",
      evidenceIds: []
    });
  });

  it("rejects unsupported claim statuses", () => {
    expect(() =>
      createClaim({ id: "claim-1", text: "Claim", status: "true" })
    ).toThrow("Unsupported claim status");
  });

  it("accepts only absolute HTTP(S) evidence URLs", () => {
    expect(() =>
      createEvidence({
        id: "e-1",
        url: "javascript:alert(1)",
        title: "Unsafe",
        publisher: "Example"
      })
    ).toThrow("Evidence URL must use HTTP or HTTPS");
  });

  it("normalizes evidence records", () => {
    const evidence = createEvidence({
      id: "e-1",
      url: "https://example.com/article",
      title: " Example article ",
      publisher: " Example News ",
      relation: "supports"
    });

    expect(evidence.title).toBe("Example article");
    expect(evidence.publisher).toBe("Example News");
    expect(evidence.relation).toBe("supports");
    expect(Object.isFrozen(evidence)).toBe(true);
  });

  it("summarizes mixed evidence without inventing a verdict", () => {
    expect(
      summarizeClaimEvidence([
        { relation: "supports" },
        { relation: "contradicts" },
        { relation: "context" }
      ])
    ).toEqual({
      signal: "mixed",
      supporting: 1,
      contradicting: 1,
      contextual: 1,
      total: 3
    });
  });

  it("does not allow verified status without explicit review", () => {
    expect(() =>
      createVerificationResult({
        claimId: "claim-1",
        status: "verified",
        evidenceIds: ["e-1"]
      })
    ).toThrow("A verified result requires an explicit review decision");
  });

  it("allows a reviewed verification result", () => {
    expect(
      createVerificationResult({
        claimId: "claim-1",
        status: "verified",
        evidenceIds: ["e-1", "e-2"],
        rationale: "Evidence reviewed.",
        reviewed: true
      }).status
    ).toBe("verified");
  });
});
