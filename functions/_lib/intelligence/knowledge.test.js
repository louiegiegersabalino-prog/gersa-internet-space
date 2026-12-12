import { describe, expect, it } from "vitest";
import { createKnowledgeRecords, retrieveKnowledge } from "./knowledge.js";

const now = new Date("2026-12-12T12:00:00.000Z");
const packet = {
  claims: [
    { claimId: "claim-verified", text: "The city published a climate plan.", status: "verified", reviewed: true, reviewedAt: "2026-12-10T00:00:00.000Z", reviewedBy: "Reviewer", rationale: "Checked", evidenceIds: ["ev-1"] },
    { claimId: "claim-partial", text: "The plan includes a transport target.", status: "partially_verified", reviewed: true, evidenceIds: ["ev-2"] },
    { claimId: "claim-false-verified", text: "The plan has a funding target.", status: "verified", reviewed: false, evidenceIds: ["ev-3"] }
  ],
  evidence: [
    { id: "ev-1", sourceEvidenceId: "source-1", claimId: "claim-verified", url: "https://city.example/plan", title: "Climate plan", publisher: "City", relation: "supports", reviewed: true, publishedAt: "2026-11-01" },
    { id: "ev-2", sourceEvidenceId: "source-2", claimId: "claim-partial", url: "https://news.example/transport", title: "Transport target", publisher: "News", relation: "context", reviewed: true, publishedAt: "2024-01-01" },
    { id: "ev-3", sourceEvidenceId: "source-3", claimId: "claim-false-verified", url: "https://other.example/funding", title: "Funding", publisher: "Other", relation: "context", reviewed: true, publishedAt: null }
  ]
};

describe("GERSA knowledge records", () => {
  it("preserves reviewed claims, source provenance, and status", () => {
    const result = createKnowledgeRecords({ reviewPacket: packet, now });
    expect(result.summary).toEqual({ total: 3, verified: 1, provisional: 2, stale: 1, freshnessUnknown: 1 });
    expect(result.records[0].sources[0].sourceEvidenceId).toBe("source-1");
    expect(result.records[0].reviewerLabel).toBe("Reviewer");
    expect(result.records[0].freshness.status).toBe("current");
    expect(result.records[1].status).toBe("partially_verified");
  });

  it("does not promote a claimed verified status without explicit review and support", () => {
    const result = createKnowledgeRecords({ reviewPacket: packet, now });
    expect(result.records[2].requestedStatus).toBe("verified");
    expect(result.records[2].status).toBe("unverified");
  });

  it("marks stale sources without changing their review status", () => {
    const result = createKnowledgeRecords({ reviewPacket: packet, now, maxAgeDays: 30 });
    expect(result.records[1].freshness.status).toBe("stale");
    expect(result.records[1].status).toBe("partially_verified");
  });

  it("rejects malformed packets and unsafe source URLs", () => {
    expect(() => createKnowledgeRecords({ reviewPacket: { claims: [], evidence: [] }, now, maxAgeDays: 0 })).toThrow("maxAgeDays");
    expect(() => createKnowledgeRecords({ reviewPacket: { claims: [], evidence: [{ id: "x", url: "javascript:alert(1)" }] }, now })).toThrow("HTTP(S)");
    expect(() => createKnowledgeRecords({ reviewPacket: { claims: [{ claimId: "x", text: "Claim", status: "unknown" }], evidence: [] }, now })).toThrow("supported status");
  });

  it("retrieves lexical matches and keeps status visible", () => {
    const records = createKnowledgeRecords({ reviewPacket: packet, now }).records;
    const result = retrieveKnowledge({ records, query: "city climate plan", limit: 5 });
    expect(result.matchMethod).toBe("lexical");
    expect(result.matches[0].record.id).toBe("claim-verified");
    expect(result.matches[0].knowledgeTier).toBe("verified");
    expect(result.matches[0].matchedTerms).toContain("climate");
  });

  it("validates retrieval bounds and handles terms with no matches", () => {
    const records = createKnowledgeRecords({ reviewPacket: packet, now }).records;
    expect(retrieveKnowledge({ records, query: "spaceship" }).matches).toHaveLength(0);
    expect(() => retrieveKnowledge({ records, query: " " })).toThrow("non-empty");
    expect(() => retrieveKnowledge({ records, query: "city", limit: 100 })).toThrow("limit");
  });
});
