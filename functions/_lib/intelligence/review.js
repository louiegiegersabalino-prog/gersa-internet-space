import { EVIDENCE_RELATIONS, CLAIM_STATUSES } from "./contracts.js";
import { evaluateClaimEvidence } from "./verification.js";
import { synthesizeResearchAnswer } from "./synthesis.js";
import { assessResearchQuality } from "./quality.js";
import { compareReviewedEvidenceAcrossSources } from "./source-reliability.js";

/** Apply only explicit reviewer decisions; never infer evidence relations or authenticate reviewers. */
export function reviewResearchPacket({
  title = "Research review", claims, evidence, evidenceDecisions,
  claimDecisions = [], reviewerLabel = null, now = new Date()
} = {}) {
  if (!Array.isArray(claims)) throw new TypeError("claims must be an array");
  if (!Array.isArray(evidence)) throw new TypeError("evidence must be an array");
  if (!Array.isArray(evidenceDecisions)) throw new TypeError("evidenceDecisions must be an array");
  if (!Array.isArray(claimDecisions)) throw new TypeError("claimDecisions must be an array");
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new TypeError("now must be a valid Date");
  if (reviewerLabel !== null && (typeof reviewerLabel !== "string" || !reviewerLabel.trim())) throw new TypeError("reviewerLabel must be a non-empty string when provided");

  const claimById = new Map();
  for (const claim of claims) {
    if (!claim || typeof claim.id !== "string" || !claim.id.trim() || typeof claim.text !== "string" || !claim.text.trim()) throw new TypeError("Every claim needs a non-empty id and text");
    if (claimById.has(claim.id)) throw new TypeError("Claim ids must be unique");
    claimById.set(claim.id, claim);
  }
  const evidenceById = new Map();
  for (const item of evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim() || typeof item.url !== "string" || !item.url.trim()) throw new TypeError("Every evidence item needs a non-empty id and URL");
    if (evidenceById.has(item.id)) throw new TypeError("Evidence ids must be unique");
    let url;
    try { url = new URL(item.url); } catch { throw new TypeError("Evidence URLs must be valid HTTP(S) URLs"); }
    if (!["http:", "https:"].includes(url.protocol)) throw new TypeError("Evidence URLs must be valid HTTP(S) URLs");
    evidenceById.set(item.id, { ...item, url: url.toString() });
  }

  const relationByPair = new Set();
  const reviewedEvidence = evidenceDecisions.map((decision) => {
    if (!decision || decision.reviewed !== true) throw new TypeError("Every evidence decision must be explicitly marked reviewed");
    if (!claimById.has(decision.claimId)) throw new TypeError("Evidence decision references an unknown claim");
    const source = evidenceById.get(decision.evidenceId);
    if (!source) throw new TypeError("Evidence decision references an unknown evidence item");
    if (!EVIDENCE_RELATIONS.includes(decision.relation)) throw new TypeError("Evidence decision needs an explicit supports, contradicts, or context relation");
    const pair = decision.claimId + "::" + decision.evidenceId;
    if (relationByPair.has(pair)) throw new TypeError("Duplicate claim/evidence review decision");
    relationByPair.add(pair);
    return Object.freeze({
      ...source, id: source.id + "::" + decision.claimId, sourceEvidenceId: source.id,
      relation: decision.relation, reviewed: true,
      reviewedBy: reviewerLabel?.trim() ?? null,
      reviewedAt: now.toISOString(), claimId: decision.claimId
    });
  });

  const claimDecisionById = new Map();
  for (const decision of claimDecisions) {
    if (!decision || decision.reviewed !== true) throw new TypeError("Every claim status decision must be explicitly marked reviewed");
    if (!claimById.has(decision.claimId)) throw new TypeError("Claim decision references an unknown claim");
    if (!CLAIM_STATUSES.includes(decision.status)) throw new TypeError("Claim decision has an unsupported status");
    if (claimDecisionById.has(decision.claimId)) throw new TypeError("Duplicate claim status decision");
    claimDecisionById.set(decision.claimId, decision);
  }

  const evaluations = claims.map((claim) => {
    const claimEvidence = reviewedEvidence.filter((item) => item.claimId === claim.id);
    const decision = claimDecisionById.get(claim.id);
    const evaluation = evaluateClaimEvidence({
      evidence: claimEvidence, reviewed: Boolean(decision),
      reviewerStatus: decision?.status ?? null
    });
    return Object.freeze({
      claimId: claim.id, text: claim.text.trim(), status: evaluation.status,
      signal: evaluation.signal, evidenceIds: evaluation.evidenceIds,
      reviewed: evaluation.reviewed,
      rationale: typeof decision?.rationale === "string" ? decision.rationale.trim() : "",
      reviewedBy: reviewerLabel?.trim() ?? null,
      reviewedAt: decision ? now.toISOString() : null,
      limitations: evaluation.limitations
    });
  });

  const synthesisClaims = evaluations.map((item) => ({
    id: item.claimId, text: item.text, status: item.status, evidenceIds: item.evidenceIds
  }));
  const synthesisEvidence = reviewedEvidence.map(({ claimId, ...item }) => item);
  const answer = synthesizeResearchAnswer({
    title, claims: synthesisClaims, evidence: synthesisEvidence,
    limitations: [
      "Review decisions are supplied by the caller and this module does not authenticate reviewer identity.",
      "A reviewed label records a human decision; it is not an independent guarantee of factual truth."
    ]
  });
  const quality = assessResearchQuality({ claims: synthesisClaims, evidence: synthesisEvidence, now });
  const crossSource = compareReviewedEvidenceAcrossSources({ claims: synthesisClaims, evidence: synthesisEvidence });

  return Object.freeze({
    title, reviewerLabel: reviewerLabel?.trim() ?? null, reviewedAt: now.toISOString(),
    claims: Object.freeze(evaluations), evidence: Object.freeze(reviewedEvidence),
    crossSource, quality, answer,
    reviewSummary: Object.freeze({
      totalClaims: claims.length,
      claimsWithExplicitStatusDecision: claimDecisionById.size,
      reviewedEvidenceRelations: reviewedEvidence.length,
      unreviewedClaims: evaluations.filter((item) => !item.reviewed).map((item) => item.claimId),
      reviewComplete: evaluations.every((item) => item.reviewed)
    }),
    limitations: Object.freeze([
      "Only explicit, validated reviewer decisions are included.",
      "This module does not authenticate reviewer identity or authorization; the calling server must enforce access control.",
      "Evidence relations are reviewer inputs, not AI-inferred semantic judgments.",
      "A reviewed status is an auditable decision record, not proof of truth.",
      "Source hostname diversity does not establish independent ownership or reporting."
    ])
  });
}
