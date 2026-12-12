const DEFAULT_MIN_CLAIM_LENGTH = 20;
const MAX_TEXT_LENGTH = 50000;

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

/** Conservative sentence segmentation; extracted text is not a truth verdict. */
export function extractClaimCandidates(text, {
  sourceId = null,
  sourceUrl = null,
  minLength = DEFAULT_MIN_CLAIM_LENGTH
} = {}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new TypeError("Research text must be a non-empty string");
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw new RangeError("Research text exceeds the maximum supported length");
  }
  if (!Number.isInteger(minLength) || minLength < 1) {
    throw new TypeError("minLength must be a positive integer");
  }

  const candidates = [];
  const sentencePattern = /[^.!?\n]+[.!?]?/g;
  for (const match of text.matchAll(sentencePattern)) {
    const raw = match[0];
    const sentence = normalizeWhitespace(raw);
    if (sentence.length < minLength) continue;
    const start = match.index + raw.search(/\S/);
    const end = start + raw.trimEnd().length;
    candidates.push(Object.freeze({
      id: \`candidate-\${candidates.length + 1}\`,
      text: sentence,
      sourceId,
      sourceUrl,
      start,
      end,
      extractionMethod: "sentence_segmentation",
      reviewStatus: "needs_review"
    }));
  }
  return Object.freeze(candidates);
}

function terms(value) {
  return new Set(value.toLocaleLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []);
}

/** Lexical overlap creates review candidates only, never support/contradiction. */
export function matchEvidenceCandidates(claims, evidence, { minSharedTerms = 2 } = {}) {
  if (!Array.isArray(claims) || !Array.isArray(evidence)) {
    throw new TypeError("claims and evidence must be arrays");
  }
  if (!Number.isInteger(minSharedTerms) || minSharedTerms < 1) {
    throw new TypeError("minSharedTerms must be a positive integer");
  }

  const matches = [];
  for (const claim of claims) {
    if (!claim || typeof claim.text !== "string" || !claim.text.trim()) continue;
    const claimTerms = terms(claim.text);
    for (const item of evidence) {
      const evidenceText = [item?.title, item?.excerpt, item?.description]
        .filter((part) => typeof part === "string")
        .join(" ");
      const evidenceTerms = terms(evidenceText);
      const sharedTerms = [...claimTerms].filter((term) => evidenceTerms.has(term));
      if (sharedTerms.length < minSharedTerms) continue;
      matches.push(Object.freeze({
        claimId: claim.id ?? null,
        evidenceId: item?.id ?? null,
        evidenceUrl: item?.url ?? null,
        sharedTerms: Object.freeze(sharedTerms),
        sharedTermCount: sharedTerms.length,
        matchType: "lexical_candidate",
        reviewRequired: true,
        relation: "undetermined"
      }));
    }
  }
  return Object.freeze(matches);
}
