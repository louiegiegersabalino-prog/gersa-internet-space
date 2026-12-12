import { describe, expect, it } from "vitest";
import { reviewResearchPacket } from "./review.js";

const now = new Date("2026-12-12T12:00:00.000Z");
const claims = [
  { id: "claim-1", text: "The city published a climate plan." },
  { id: "claim-2", text: "The plan includes a transport target." }
];
const evidence = [
  { id: "source-1", url: "https://city.example/climate", title: "City climate plan", publisher: "City", excerpt: "Climate plan", publishedAt: "2026-11-01" },
  { id: "source-2", url: "https://news.example/transport", title: "Transport coverage", publisher: "News", excerpt: "Transport target", publishedAt: "2026-11-02" },
  { id: "source-3", url: "https://review.example/analysis", title: "Independent analysis", publisher: "Review", excerpt: "Analysis", publishedAt: "2026-11-03" }
];

describe("GERSA explicit research review", () => {
  it("applies explicit evidence and claim decisions and produces traceable outputs", () => {
    const result = reviewResearchPacket({
      title: "Climate plan review", claims, evidence, reviewerLabel: "Editorial reviewer", now,
      evidenceDecisions: [
        { claimId: "claim-1", evidenceId: "source-1", relation: "supports", reviewed: true },
        { claimId: "claim-1", evidenceId: "source-3", relation: "context", reviewed: true },
        { claimId: "claim-2", evidenceId: "source-2", relation: "supports", reviewed: true }
      ],
      claimDecisions: [
        { claimId: "claim-1", status: "verified", rationale: "Checked against the city document.", reviewed: true },
        { claimId: "claim-2", status: "partially_verified", rationale: "Target wording needs more context.", reviewed: true }
      ]
    });
    expect(result.claims[0].status).toBe("verified");
    expect(result.claims[1].status).toBe("partially_verified");
    expect(result.reviewSummary.reviewComplete).toBe(true);
    expect(result.answer.sources).toHaveLength(3);
    expect(result.claims[0].reviewedBy).toBe("Editorial reviewer");
    expect(result.quality.coverage.ratio).toBe(1);
  });

  it("blocks verified status when reviewed evidence contains contradiction", () => {
    const result = reviewResearchPacket({
      claims: [claims[0]], evidence: [evidence[0], evidence[1]], now,
      evidenceDecisions: [
        { claimId: "claim-1", evidenceId: "source-1", relation: "supports", reviewed: true },
        { claimId: "claim-1", evidenceId: "source-2", relation: "contradicts", reviewed: true }
      ],
      claimDecisions: [{ claimId: "claim-1", status: "verified", reviewed: true }]
    });
    expect(result.claims[0].status).toBe("partially_verified");
    expect(result.claims[0].signal).toBe("mixed");
  });

  it("leaves claims without explicit status review unverified", () => {
    const result = reviewResearchPacket({
      claims: [claims[0]], evidence: [evidence[0]], now,
      evidenceDecisions: [{ claimId: "claim-1", evidenceId: "source-1", relation: "supports", reviewed: true }]
    });
    expect(result.claims[0].status).toBe("unverified");
    expect(result.reviewSummary.reviewComplete).toBe(false);
    expect(result.reviewSummary.unreviewedClaims).toEqual(["claim-1"]);
  });

  it("rejects missing review flags, invalid relations, and unknown references", () => {
    expect(() => reviewResearchPacket({
      claims, evidence, now,
      evidenceDecisions: [{ claimId: "claim-1", evidenceId: "source-1", relation: "supports" }]
    })).toThrow("explicitly marked reviewed");
    expect(() => reviewResearchPacket({
      claims, evidence, now,
      evidenceDecisions: [{ claimId: "claim-1", evidenceId: "source-1", relation: "maybe", reviewed: true }]
    })).toThrow("explicit supports");
    expect(() => reviewResearchPacket({
      claims, evidence, now,
      evidenceDecisions: [{ claimId: "missing", evidenceId: "source-1", relation: "supports", reviewed: true }]
    })).toThrow("unknown claim");
  });

  it("does not promote context-only evidence to verified and rejects duplicate decisions", () => {
    const result = reviewResearchPacket({
      claims: [claims[0]], evidence: [evidence[0]], now,
      evidenceDecisions: [{ claimId: "claim-1", evidenceId: "source-1", relation: "context", reviewed: true }],
      claimDecisions: [{ claimId: "claim-1", status: "verified", reviewed: true }]
    });
    expect(result.claims[0].status).toBe("unverified");
    expect(() => reviewResearchPacket({
      claims: [claims[0]], evidence: [evidence[0]], now,
      evidenceDecisions: [
        { claimId: "claim-1", evidenceId: "source-1", relation: "supports", reviewed: true },
        { claimId: "claim-1", evidenceId: "source-1", relation: "context", reviewed: true }
      ]
    })).toThrow("Duplicate claim/evidence");
  });
});
