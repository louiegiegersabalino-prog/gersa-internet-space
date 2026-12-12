import { CLAIM_STATUSES, EVIDENCE_RELATIONS } from "./contracts.js";

/**
 * Reports transparent research-quality indicators.
 * The qualitative confidence label is a conservative workflow heuristic,
 * not a probability, source-credibility score, or proof of truth.
 */
export function assessResearchQuality({ claims, evidence, now = new Date() } = {}) {
  if (!Array.isArray(claims)) throw new TypeError("claims must be an array");
  if (!Array.isArray(evidence)) throw new TypeError("evidence must be an array");
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new TypeError("now must be a valid Date");

  const evidenceById = new Map();
  for (const item of evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim()) throw new TypeError("Every evidence item needs an id");
    if (typeof item.url !== "string") throw new TypeError("Every evidence item needs a URL");
    let parsed;
    try { parsed = new URL(item.url); } catch { throw new TypeError("Evidence URLs must be valid HTTP(S) URLs"); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new TypeError("Evidence URLs must be valid HTTP(S) URLs");
    if (item.relation != null && !EVIDENCE_RELATIONS.includes(item.relation)) throw new TypeError("Unsupported evidence relation");
    evidenceById.set(item.id, { ...item, hostname: parsed.hostname.toLowerCase() });
  }

  let citedClaims = 0, verifiedClaims = 0, verifiedClaimsWithSources = 0;
  let claimsWithContradictions = 0, staleSources = 0, datedSources = 0;
  const referencedEvidence = new Map();
  const claimCoverage = claims.map((claim) => {
    if (!claim || typeof claim.text !== "string" || !claim.text.trim()) throw new TypeError("Every claim needs non-empty text");
    if (!CLAIM_STATUSES.includes(claim.status)) throw new TypeError("Unsupported claim status");
    const ids = Array.isArray(claim.evidenceIds) ? [...new Set(claim.evidenceIds)] : [];
    const matched = ids.map((id) => evidenceById.get(id)).filter(Boolean);
    for (const item of matched) referencedEvidence.set(item.id, item);
    const hasCitation = matched.length > 0;
    if (hasCitation) citedClaims += 1;
    if (claim.status === "verified") {
      verifiedClaims += 1;
      if (hasCitation) verifiedClaimsWithSources += 1;
    }
    if (matched.some((item) => item.relation === "contradicts")) claimsWithContradictions += 1;
    return Object.freeze({
      claimId: claim.id ?? null,
      status: claim.status,
      cited: hasCitation,
      matchedEvidenceCount: matched.length,
      missingEvidenceIds: Object.freeze(ids.filter((id) => !evidenceById.has(id)))
    });
  });

  for (const item of referencedEvidence.values()) {
    if (typeof item.publishedAt !== "string" || !item.publishedAt.trim()) continue;
    const date = new Date(item.publishedAt);
    if (Number.isNaN(date.getTime())) continue;
    datedSources += 1;
    if (date.getTime() > now.getTime() + 86400000 || now.getTime() - date.getTime() > 365 * 86400000) staleSources += 1;
  }

  const hostnames = [...new Set([...referencedEvidence.values()].map((item) => item.hostname))];
  const claimCount = claims.length;
  const coverage = claimCount ? citedClaims / claimCount : 0;
  const allVerifiedAndCited = claimCount > 0 && verifiedClaims === claimCount && verifiedClaimsWithSources === claimCount;
  const hasContradictions = claimsWithContradictions > 0;
  let confidence = "low";
  let explanation = "There is not enough traceable, reviewed evidence to support a stronger confidence label.";
  if (allVerifiedAndCited && !hasContradictions && hostnames.length >= 2 && staleSources === 0 && datedSources === referencedEvidence.size) {
    confidence = "high";
    explanation = "Every supplied claim is marked verified and cited; no contradictory relation is recorded; referenced sources span at least two hostnames and have valid, non-stale publication dates. This is a workflow indicator, not proof or a probability.";
  } else if (citedClaims > 0 && !hasContradictions && verifiedClaimsWithSources > 0) {
    confidence = "medium";
    explanation = "At least one verified claim has traceable evidence, but review coverage, source diversity, or source-date completeness does not meet the stricter high-confidence criteria.";
  }
  const warnings = [];
  if (claimCount === 0) warnings.push("No claims were supplied.");
  if (coverage < 1) warnings.push("Some claims have no matching source citation.");
  if (hasContradictions) warnings.push("Contradictory evidence relations are attached to one or more claims.");
  if (hostnames.length < 2) warnings.push("Fewer than two distinct hostnames are represented; this does not establish independence even when more are present.");
  if (referencedEvidence.size && datedSources < referencedEvidence.size) warnings.push("Some referenced sources have no valid publication date.");
  if (staleSources) warnings.push("Some referenced sources are older than one year or have future publication dates; age alone does not make a source invalid.");
  warnings.push("Hostname diversity is not proof of independent ownership or reporting.");
  warnings.push("Confidence labels are qualitative workflow heuristics, not statistical probabilities or publisher credibility ratings.");

  return Object.freeze({
    confidence,
    explanation,
    coverage: Object.freeze({
      totalClaims: claimCount,
      claimsWithCitations: citedClaims,
      claimsWithoutCitations: claimCount - citedClaims,
      ratio: coverage
    }),
    review: Object.freeze({
      verifiedClaims,
      verifiedClaimsWithSources,
      claimsWithContradictions
    }),
    sources: Object.freeze({
      referencedEvidenceCount: referencedEvidence.size,
      distinctHostnames: Object.freeze(hostnames),
      hostnameCount: hostnames.length,
      datedSources,
      staleSources
    }),
    claimCoverage: Object.freeze(claimCoverage),
    warnings: Object.freeze(warnings)
  });
}
