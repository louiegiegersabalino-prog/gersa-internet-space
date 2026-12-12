import { searchWeb } from "./research/search.js";
import { analyzeSourceSet } from "./sources/analyzer.js";
import { extractClaimCandidates, matchEvidenceCandidates } from "./claims.js";
import { assessSourceReliability } from "./source-reliability.js";

const MAX_QUERY_LENGTH = 400;
const MAX_RESULTS = 10;
const MAX_CLAIMS = 100;
const MAX_DESCRIPTION_LENGTH = 3000;

function validateQuery(query) {
  if (typeof query !== "string" || !query.trim()) {
    throw new TypeError("A research query is required.");
  }
  const normalized = query.trim();
  if (normalized.length > MAX_QUERY_LENGTH) {
    throw new RangeError("The research query is too long.");
  }
  return normalized;
}

/**
 * Runs the deterministic, provider-neutral research preparation pipeline.
 *
 * Search results are treated as leads. Extracted claims and lexical matches
 * remain unreviewed; this function never assigns evidence relations or truth
 * statuses. The search adapter can be injected for offline tests.
 */
export async function runResearchPipeline({
  query,
  env,
  search = searchWeb,
  now = new Date(),
  count = 5
} = {}) {
  const normalizedQuery = validateQuery(query);
  if (typeof search !== "function") throw new TypeError("search must be a function");
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError("now must be a valid Date.");
  }
  if (!Number.isInteger(count) || count < 1 || count > MAX_RESULTS) {
    throw new RangeError(`count must be between 1 and ${MAX_RESULTS}.`);
  }

  const searchResponse = await search({ query: normalizedQuery, env, count });
  if (!searchResponse || !Array.isArray(searchResponse.results)) {
    throw new TypeError("The search adapter returned an invalid result set.");
  }

  const results = searchResponse.results.slice(0, count);
  const sources = results.map((item, index) => {
    if (!item || typeof item.url !== "string" || typeof item.title !== "string") {
      return null;
    }
    return {
      id: `source-${index + 1}`,
      url: item.url,
      title: item.title.slice(0, 500),
      publisher: typeof item.source === "string" ? item.source.slice(0, 200) : "",
      description: typeof item.description === "string"
        ? item.description.slice(0, MAX_DESCRIPTION_LENGTH)
        : "",
      publishedAt: typeof item.publishedAt === "string" ? item.publishedAt : null
    };
  }).filter(Boolean);

  const sourceAnalysis = analyzeSourceSet(sources, { now });
  const sourceReliability = assessSourceReliability(sources.map((source) => ({
    ...source,
    excerpt: source.description
  })));

  const claimCandidates = [];
  for (const source of sourceAnalysis.sources) {
    if (!source.description) continue;
    const candidates = extractClaimCandidates(source.description, {
      sourceId: sources.find((item) => item.url === source.url)?.id ?? null,
      sourceUrl: source.url
    });
    for (const candidate of candidates) {
      if (claimCandidates.length >= MAX_CLAIMS) break;
      claimCandidates.push(candidate);
    }
    if (claimCandidates.length >= MAX_CLAIMS) break;
  }

  const evidenceCandidates = sources.map((source) => ({
    id: source.id,
    url: source.url,
    title: source.title,
    excerpt: source.description
  }));
  const evidenceMatches = matchEvidenceCandidates(claimCandidates, evidenceCandidates);

  return Object.freeze({
    query: normalizedQuery,
    provider: typeof searchResponse.provider === "string" ? searchResponse.provider : "custom",
    retrievedAt: typeof searchResponse.retrievedAt === "string"
      ? searchResponse.retrievedAt
      : now.toISOString(),
    stages: Object.freeze({
      search: Object.freeze({ status: "completed", resultCount: sources.length }),
      sourceAnalysis: Object.freeze({ status: "completed", analyzedCount: sourceAnalysis.sources.length }),
      sourceReliability: Object.freeze({ status: "completed", analyzedCount: sourceReliability.sources.length }),
      claimExtraction: Object.freeze({ status: "completed", candidateCount: claimCandidates.length }),
      evidenceMatching: Object.freeze({
        status: "candidate_only",
        matchCount: evidenceMatches.length,
        relationAssignment: "not_performed"
      }),
      humanReview: Object.freeze({ status: "required", verifiedClaims: 0 })
    }),
    sources: sourceAnalysis.sources,
    sourceReliability,
    claimCandidates,
    evidenceMatches,
    reviewRequired: true,
    limitations: Object.freeze([
      "Search results are research leads, not verified facts.",
      "Claim extraction uses sentence segmentation and may include incomplete or irrelevant statements.",
      "Evidence matching is lexical only; shared terms do not establish support or contradiction.",
      "No evidence relations or claim truth statuses are assigned by this pipeline.",
      "Publisher identity, credibility, ownership, and source independence are not authenticated.",
      "Human review and reliable source inspection are required before producing a verified answer."
    ])
  });
}
