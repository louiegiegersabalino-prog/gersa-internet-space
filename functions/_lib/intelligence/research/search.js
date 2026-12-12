const BRAVE_SEARCH_URL = "https://api.search.brave.com/res/v1/web/search";
const DEFAULT_RESULT_COUNT = 5;
const MAX_RESULT_COUNT = 10;
const MAX_QUERY_LENGTH = 400;

export class ResearchSearchError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "ResearchSearchError";
    this.code = code;
  }
}

function validateQuery(query) {
  if (typeof query !== "string" || !query.trim()) {
    throw new ResearchSearchError("A search query is required.", "INVALID_QUERY");
  }

  const normalized = query.trim();
  if (normalized.length > MAX_QUERY_LENGTH) {
    throw new ResearchSearchError("The search query is too long.", "QUERY_TOO_LONG");
  }

  return normalized;
}

function normalizeResult(item) {
  if (!item || typeof item !== "object") return null;

  let url;
  try {
    url = new URL(item.url);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (typeof item.title !== "string" || !item.title.trim()) return null;

  let source = "";
  try {
    source = url.hostname.toLowerCase();
  } catch {
    return null;
  }

  return Object.freeze({
    title: item.title.trim().slice(0, 500),
    url: url.toString(),
    source,
    description:
      typeof item.description === "string"
        ? item.description.trim().slice(0, 3000)
        : "",
    publishedAt:
      typeof item.page_age === "string" ? item.page_age : null
  });
}

/**
 * Performs server-side web search through Brave Search.
 * Requires BRAVE_SEARCH_API_KEY in the server environment.
 * Search results are leads for research, never proof or automatic truth verdicts.
 */
export async function searchWeb({
  query,
  env,
  count = DEFAULT_RESULT_COUNT,
  fetchImpl = fetch
}) {
  const normalizedQuery = validateQuery(query);

  if (!Number.isInteger(count) || count < 1 || count > MAX_RESULT_COUNT) {
    throw new ResearchSearchError(
      `Result count must be between 1 and ${MAX_RESULT_COUNT}.`,
      "INVALID_COUNT"
    );
  }

  const apiKey = env?.BRAVE_SEARCH_API_KEY;
  if (typeof apiKey !== "string" || !apiKey.trim()) {
    throw new ResearchSearchError(
      "Web research is not configured.",
      "SEARCH_NOT_CONFIGURED"
    );
  }

  const url = new URL(BRAVE_SEARCH_URL);
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("count", String(count));
  url.searchParams.set("safesearch", "moderate");

  let response;
  try {
    response = await fetchImpl(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Subscription-Token": apiKey.trim()
      }
    });
  } catch {
    throw new ResearchSearchError(
      "The web research service could not be reached.",
      "SEARCH_NETWORK_ERROR"
    );
  }

  if (!response?.ok) {
    throw new ResearchSearchError(
      "The web research service returned an error.",
      "SEARCH_PROVIDER_ERROR"
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ResearchSearchError(
      "The web research service returned an invalid response.",
      "SEARCH_INVALID_RESPONSE"
    );
  }

  const results = Array.isArray(payload?.web?.results)
    ? payload.web.results.map(normalizeResult).filter(Boolean).slice(0, count)
    : [];

  return Object.freeze({
    query: normalizedQuery,
    provider: "brave",
    results,
    resultCount: results.length,
    retrievedAt: new Date().toISOString()
  });
}
