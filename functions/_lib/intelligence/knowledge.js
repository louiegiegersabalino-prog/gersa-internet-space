import { CLAIM_STATUSES, EVIDENCE_RELATIONS } from "./contracts.js";

const MAX_RECORDS = 5000;
const MAX_QUERY_LENGTH = 4000;
const MAX_LIMIT = 50;
const DAY_MS = 86400000;

function requireDate(value, field) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new TypeError(field + " must be a valid date");
  return date;
}

function safeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function sourceFreshness(items, now, maxAgeDays) {
  const dates = items
    .map((item) => typeof item.publishedAt === "string" ? new Date(item.publishedAt) : null)
    .filter((date) => date && !Number.isNaN(date.getTime()) && date.getTime() <= now.getTime());
  if (!dates.length) return Object.freeze({ status: "unknown", newestPublishedAt: null, ageDays: null });
  const newest = new Date(Math.max(...dates.map((date) => date.getTime())));
  const ageDays = Math.floor((now.getTime() - newest.getTime()) / DAY_MS);
  return Object.freeze({
    status: ageDays > maxAgeDays ? "stale" : "current",
    newestPublishedAt: newest.toISOString(),
    ageDays
  });
}

/**
 * Convert an explicitly reviewed research packet into portable knowledge records.
 * This is an in-memory transformation only; it does not persist data.
 */
export function createKnowledgeRecords({ reviewPacket, now = new Date(), maxAgeDays = 365 } = {}) {
  const currentTime = requireDate(now, "now");
  if (!reviewPacket || !Array.isArray(reviewPacket.claims) || !Array.isArray(reviewPacket.evidence)) {
    throw new TypeError("reviewPacket must contain claims and evidence arrays");
  }
  if (reviewPacket.claims.length > MAX_RECORDS || reviewPacket.evidence.length > MAX_RECORDS * 10) {
    throw new RangeError("reviewPacket exceeds supported record limits");
  }
  if (!Number.isInteger(maxAgeDays) || maxAgeDays < 1 || maxAgeDays > 36500) {
    throw new TypeError("maxAgeDays must be an integer between 1 and 36500");
  }

  const evidenceIds = new Set();
  for (const item of reviewPacket.evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim() || evidenceIds.has(item.id)) {
      throw new TypeError("Evidence items must have unique non-empty ids");
    }
    if (!safeHttpUrl(item.url)) throw new TypeError("Evidence items must have valid HTTP(S) URLs");
    if (item.relation != null && !EVIDENCE_RELATIONS.includes(item.relation)) {
      throw new TypeError("Evidence item has an unsupported relation");
    }
    evidenceIds.add(item.id);
  }

  const claimIds = new Set();
  const records = reviewPacket.claims.map((claim) => {
    if (!claim || typeof claim.claimId !== "string" || !claim.claimId.trim() ||
        typeof claim.text !== "string" || !claim.text.trim() || !CLAIM_STATUSES.includes(claim.status)) {
      throw new TypeError("Reviewed claims need a unique id, text, and supported status");
    }
    if (claimIds.has(claim.claimId)) throw new TypeError("Claim ids must be unique");
    claimIds.add(claim.claimId);
    if (claim.reviewed !== true && claim.status === "verified") {
      // Never allow an unreviewed label to enter the verified knowledge tier.
    }
    const linked = reviewPacket.evidence.filter((item) =>
      item.claimId === claim.claimId && Array.isArray(claim.evidenceIds) && claim.evidenceIds.includes(item.id)
    );
    const supporting = linked.filter((item) => item.reviewed === true && item.relation === "supports");
    const contradictory = linked.filter((item) => item.reviewed === true && item.relation === "contradicts");
    const safeVerified = claim.status === "verified" && claim.reviewed === true &&
      supporting.length > 0 && contradictory.length === 0;
    const status = claim.status === "verified" && !safeVerified
      ? (contradictory.length ? "partially_verified" : "unverified")
      : claim.status;
    const freshness = sourceFreshness(linked, currentTime, maxAgeDays);
    return Object.freeze({
      id: claim.claimId,
      claimId: claim.claimId,
      text: claim.text.trim(),
      status,
      requestedStatus: claim.status,
      reviewed: claim.reviewed === true,
      reviewedAt: typeof claim.reviewedAt === "string" ? claim.reviewedAt : null,
      reviewerLabel: typeof claim.reviewedBy === "string" ? claim.reviewedBy : null,
      rationale: typeof claim.rationale === "string" ? claim.rationale : "",
      evidenceIds: Object.freeze(linked.map((item) => item.id)),
      sources: Object.freeze(linked.map((item) => Object.freeze({
        id: item.id,
        sourceEvidenceId: typeof item.sourceEvidenceId === "string" ? item.sourceEvidenceId : null,
        url: safeHttpUrl(item.url),
        title: typeof item.title === "string" ? item.title : "",
        publisher: typeof item.publisher === "string" ? item.publisher : "",
        relation: item.relation ?? "context",
        reviewed: item.reviewed === true,
        publishedAt: typeof item.publishedAt === "string" ? item.publishedAt : null
      }))),
      freshness,
      createdAt: currentTime.toISOString(),
      limitations: Object.freeze([
        "This record preserves a review decision; it is not an independent guarantee of truth.",
        "Freshness describes source dates and does not change the review status.",
        "Records are returned in memory only and are not persisted."
      ])
    });
  });

  const summary = Object.freeze({
    total: records.length,
    verified: records.filter((item) => item.status === "verified").length,
    provisional: records.filter((item) => item.status !== "verified").length,
    stale: records.filter((item) => item.freshness.status === "stale").length,
    freshnessUnknown: records.filter((item) => item.freshness.status === "unknown").length
  });
  return Object.freeze({
    records: Object.freeze(records),
    summary,
    limitations: Object.freeze([
      "Only explicitly reviewed claims with reviewed supporting evidence and no reviewed contradiction can enter the verified tier.",
      "Provisional, contradicted, outdated, and unverified records remain labeled and are never silently promoted.",
      "Freshness is a date-based indicator, not a truth judgment.",
      "This module does not write to a database or provide authenticated access control."
    ])
  });
}

function tokenize(value) {
  return (value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((token) => token.length > 1);
}

/** Retrieve records by transparent lexical token overlap; this is not semantic search. */
export function retrieveKnowledge({ records, query, limit = 10 } = {}) {
  if (!Array.isArray(records)) throw new TypeError("records must be an array");
  if (records.length > MAX_RECORDS) throw new RangeError("records exceeds the supported limit");
  if (typeof query !== "string" || !query.trim() || query.length > MAX_QUERY_LENGTH) {
    throw new TypeError("query must be a non-empty string no longer than 4000 characters");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw new TypeError("limit must be an integer between 1 and 50");
  }
  const queryTokens = [...new Set(tokenize(query))];
  if (!queryTokens.length) {
    return Object.freeze({
      query, matchMethod: "lexical", matches: Object.freeze([]),
      limitations: Object.freeze(["No searchable query terms were found.", "Lexical overlap is not semantic understanding."])
    });
  }
  const matches = records.map((record) => {
    if (!record || typeof record.text !== "string" || !CLAIM_STATUSES.includes(record.status)) return null;
    const recordTokens = new Set(tokenize(record.text));
    const matchedTerms = queryTokens.filter((token) => recordTokens.has(token));
    if (!matchedTerms.length) return null;
    return Object.freeze({
      record,
      score: matchedTerms.length / queryTokens.length,
      matchedTerms: Object.freeze(matchedTerms),
      knowledgeTier: record.status === "verified" ? "verified" : "provisional"
    });
  }).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id))
    .slice(0, limit);
  return Object.freeze({
    query,
    matchMethod: "lexical",
    matches: Object.freeze(matches),
    limitations: Object.freeze([
      "Matching uses exact normalized token overlap, not semantic or vector search.",
      "A lexical match does not validate a claim or change its review status.",
      "Always inspect each record's status, citations, and freshness before relying on it."
    ])
  });
}
