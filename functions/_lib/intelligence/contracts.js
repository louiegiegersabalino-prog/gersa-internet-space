export const CLAIM_STATUSES = Object.freeze([
  "verified",
  "partially_verified",
  "unverified",
  "contradicted",
  "outdated"
]);

export const EVIDENCE_RELATIONS = Object.freeze([
  "supports",
  "contradicts",
  "context"
]);

function requireText(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`\u001b[0m${field} must be a non-empty string`);
  }
  return value.trim();
}

function uniqueStrings(values, field) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${field} must be an array`);
  }
  return [...new Set(values.map((value) => requireText(value, field)))];
}

export function createClaim({
  id,
  text,
  status = "unverified",
  evidenceIds = []
}) {
  const claimId = requireText(id, "id");
  const claimText = requireText(text, "text");

  if (!CLAIM_STATUSES.includes(status)) {
    throw new TypeError("Unsupported claim status");
  }

  return Object.freeze({
    id: claimId,
    text: claimText,
    status,
    evidenceIds: uniqueStrings(evidenceIds, "evidence id")
  });
}

export function createEvidence({
  id,
  url,
  title,
  publisher,
  excerpt = "",
  publishedAt = null,
  retrievedAt = null,
  relation = "context"
}) {
  const evidenceId = requireText(id, "id");
  const evidenceUrl = requireText(url, "url");

  let parsedUrl;
  try {
    parsedUrl = new URL(evidenceUrl);
  } catch {
    throw new TypeError("Evidence URL must be a valid absolute URL");
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new TypeError("Evidence URL must use HTTP or HTTPS");
  }

  if (!EVIDENCE_RELATIONS.includes(relation)) {
    throw new TypeError("Unsupported evidence relation");
  }

  return Object.freeze({
    id: evidenceId,
    url: parsedUrl.toString(),
    title: requireText(title, "title"),
    publisher: requireText(publisher, "publisher"),
    excerpt: typeof excerpt === "string" ? excerpt.trim() : "",
    publishedAt: publishedAt ?? null,
    retrievedAt: retrievedAt ?? null,
    relation
  });
}

/**
 * This is an evidence summary, not an automatic truth verdict.
 * A claim can only be marked verified after a separate review decision.
 */
export function summarizeClaimEvidence(evidence = []) {
  if (!Array.isArray(evidence)) {
    throw new TypeError("evidence must be an array");
  }

  const supporting = evidence.filter((item) => item?.relation === "supports").length;
  const contradicting = evidence.filter((item) => item?.relation === "contradicts").length;
  const contextual = evidence.filter((item) => item?.relation === "context").length;

  let signal = "insufficient";
  if (supporting > 0 && contradicting > 0) signal = "mixed";
  else if (supporting > 0) signal = "supporting";
  else if (contradicting > 0) signal = "contradicting";

  return Object.freeze({
    signal,
    supporting,
    contradicting,
    contextual,
    total: evidence.length
  });
}

export function createVerificationResult({
  claimId,
  status = "unverified",
  evidenceIds = [],
  rationale = "",
  reviewed = false
}) {
  const id = requireText(claimId, "claimId");

  if (!CLAIM_STATUSES.includes(status)) {
    throw new TypeError("Unsupported claim status");
  }

  if (status === "verified" && reviewed !== true) {
    throw new TypeError("A verified result requires an explicit review decision");
  }

  return Object.freeze({
    claimId: id,
    status,
    evidenceIds: uniqueStrings(evidenceIds, "evidence id"),
    rationale: typeof rationale === "string" ? rationale.trim() : "",
    reviewed: reviewed === true
  });
}
