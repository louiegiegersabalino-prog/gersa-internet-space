const STOP = new Set(["the","and","for","with","from","that","this","are","was","were","has","have"]);
function normalizedText(value) {
  return typeof value === "string" ? value.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(/\s+/).filter((word) => word && !STOP.has(word)).join(" ") : "";
}
function safeUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return url;
  } catch { return null; }
}
function publisherKey(value) {
  return typeof value === "string" ? value.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim() : "";
}

/**
 * Evaluates only observable metadata. It does not authenticate publishers,
 * infer ownership, or assign a numeric credibility score.
 */
export function assessSourceReliability(sources = []) {
  if (!Array.isArray(sources)) throw new TypeError("sources must be an array");
  const seenUrls = new Map(), titleGroups = new Map(), contentGroups = new Map();
  const normalized = sources.map((source) => {
    if (!source || typeof source.id !== "string" || !source.id.trim()) throw new TypeError("Every source needs an id");
    const url = safeUrl(source.url);
    if (!url) throw new TypeError("Every source needs a valid HTTP(S) URL");
    const hostname = url.hostname.toLowerCase();
    const title = normalizedText(source.title);
    const content = normalizedText(source.excerpt ?? source.description);
    const publisher = publisherKey(source.publisher);
    const publisherId = publisherKey(source.publisherId);
    const duplicateUrlOf = seenUrls.get(url.toString()) ?? null;
    if (!duplicateUrlOf) seenUrls.set(url.toString(), source.id);
    if (title) {
      const group = titleGroups.get(title) ?? [];
      group.push(source.id); titleGroups.set(title, group);
    }
    if (content && content.length >= 80) {
      const group = contentGroups.get(content) ?? [];
      group.push(source.id); contentGroups.set(content, group);
    }
    const date = typeof source.publishedAt === "string" ? new Date(source.publishedAt) : null;
    const validDate = date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
    const sourceType = ["primary", "secondary", "tertiary"].includes(source.sourceType) ? source.sourceType : "unclassified";
    return { id: source.id, hostname, title, content, publisher, publisherId, duplicateUrlOf, validDate, sourceType, declaredOwnershipGroup: publisherId || null };
  });
  const duplicateTitleGroups = [...titleGroups.entries()].filter(([, ids]) => ids.length > 1).map(([title, ids]) => Object.freeze({ normalizedTitle: title, sourceIds: Object.freeze(ids) }));
  const possibleSyndicationGroups = [...contentGroups.entries()].filter(([, ids]) => ids.length > 1).map(([fingerprint, ids]) => Object.freeze({ contentFingerprint: fingerprint.slice(0, 120), sourceIds: Object.freeze(ids), reviewRequired: true }));
  const publisherGroups = new Map();
  const ownershipGroups = new Map();
  for (const item of normalized) {
    if (item.publisher) {
      const ids = publisherGroups.get(item.publisher) ?? [];
      ids.push(item.id); publisherGroups.set(item.publisher, ids);
    }
    if (item.declaredOwnershipGroup) {
      const ids = ownershipGroups.get(item.declaredOwnershipGroup) ?? [];
      ids.push(item.id); ownershipGroups.set(item.declaredOwnershipGroup, ids);
    }
  }
  const results = normalized.map((item) => Object.freeze({
    id: item.id,
    hostname: item.hostname,
    duplicateUrlOf: item.duplicateUrlOf,
    publisherLabel: item.publisher || null,
    publisherLabelGroup: item.publisher ? Object.freeze(publisherGroups.get(item.publisher)) : Object.freeze([]),
    declaredOwnershipGroup: item.declaredOwnershipGroup,
    declaredOwnershipGroupSourceIds: item.declaredOwnershipGroup ? Object.freeze(ownershipGroups.get(item.declaredOwnershipGroup)) : Object.freeze([]),
    sourceType: item.sourceType,
    publishedAt: item.validDate,
    metadata: Object.freeze({
      titleAvailable: Boolean(item.title),
      publisherLabelAvailable: Boolean(item.publisher),
      declaredOwnershipIdAvailable: Boolean(item.publisherId),
      publicationDateAvailable: Boolean(item.validDate),
      sourceTypeExplicitlyClassified: item.sourceType !== "unclassified"
    }),
    limitations: Object.freeze([
      "Publisher labels and ownership identifiers are supplied metadata and have not been authenticated.",
      "Primary/secondary/tertiary classification is accepted only when explicitly supplied; it is not inferred from a URL.",
      "No publisher credibility score is calculated."
    ])
  }));
  return Object.freeze({
    sources: Object.freeze(results),
    duplicateTitleGroups: Object.freeze(duplicateTitleGroups),
    possibleSyndicationGroups: Object.freeze(possibleSyndicationGroups),
    warnings: Object.freeze([
      "Matching titles or text can indicate duplication or syndication, but require human review.",
      "Different hostnames do not prove independent ownership or reporting.",
      "Missing ownership metadata is unknown, not evidence of independence.",
      "Metadata analysis does not authenticate a source or establish factual accuracy."
    ])
  });
}

/**
 * Summarizes already-reviewed evidence relations by claim and hostname.
 * It does not decide whether sources semantically agree.
 */
export function compareReviewedEvidenceAcrossSources({ claims, evidence } = {}) {
  if (!Array.isArray(claims)) throw new TypeError("claims must be an array");
  if (!Array.isArray(evidence)) throw new TypeError("evidence must be an array");
  const evidenceById = new Map();
  for (const item of evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim()) throw new TypeError("Every evidence item needs an id");
    if (!["supports", "contradicts", "context"].includes(item.relation)) throw new TypeError("Evidence relations must be pre-reviewed");
    const url = safeUrl(item.url);
    if (!url) throw new TypeError("Evidence URLs must be valid HTTP(S) URLs");
    evidenceById.set(item.id, { ...item, hostname: url.hostname.toLowerCase() });
  }
  return Object.freeze(claims.map((claim) => {
    if (!claim || typeof claim.text !== "string" || !claim.text.trim()) throw new TypeError("Every claim needs text");
    const ids = Array.isArray(claim.evidenceIds) ? [...new Set(claim.evidenceIds)] : [];
    const matched = ids.map((id) => evidenceById.get(id)).filter(Boolean);
    const hosts = (relation) => [...new Set(matched.filter((item) => item.relation === relation).map((item) => item.hostname))];
    const supportingHosts = hosts("supports"), contradictingHosts = hosts("contradicts");
    const hasSupport = supportingHosts.length > 0, hasContradiction = contradictingHosts.length > 0;
    return Object.freeze({
      claimId: claim.id ?? null,
      supportingEvidenceCount: matched.filter((item) => item.relation === "supports").length,
      contradictingEvidenceCount: matched.filter((item) => item.relation === "contradicts").length,
      contextualEvidenceCount: matched.filter((item) => item.relation === "context").length,
      supportingHostnames: Object.freeze(supportingHosts),
      contradictingHostnames: Object.freeze(contradictingHosts),
      reviewedSignal: hasSupport && hasContradiction ? "mixed" : hasSupport ? "supporting_only" : hasContradiction ? "contradicting_only" : "insufficient",
      independentSourcesEstablished: false,
      reviewRequired: true,
      limitation: "This is a count of pre-reviewed evidence relations by hostname, not semantic agreement or source independence."
    });
  }));
}
