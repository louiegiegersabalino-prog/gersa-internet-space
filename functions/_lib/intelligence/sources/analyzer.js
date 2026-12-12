const DAY_MS = 24 * 60 * 60 * 1000;

function asDate(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function normalizedUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";
    url.hostname = url.hostname.toLowerCase();
    if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "");
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) {
        url.searchParams.delete(key);
      }
    }
    url.searchParams.sort();
    return url.toString();
  } catch {
    return null;
  }
}

function hostnameFromUrl(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function classifyFreshness(publishedAt, now) {
  const date = asDate(publishedAt);
  if (!date) return "unknown";
  const ageMs = now.getTime() - date.getTime();
  if (ageMs < -DAY_MS) return "future_or_invalid";
  const ageDays = Math.floor(Math.max(0, ageMs) / DAY_MS);
  if (ageDays <= 30) return "recent";
  if (ageDays <= 365) return "within_year";
  return "older";
}

/**
 * Analyze metadata already returned by a search provider.
 * This does not crawl pages, authenticate publishers, or establish truth.
 */
export function analyzeSource(source, { now = new Date() } = {}) {
  if (!source || typeof source !== "object") {
    throw new TypeError("A source record is required");
  }

  const url = normalizedUrl(source.url);
  if (!url) throw new TypeError("Source URL must be a valid HTTP(S) URL");

  const hostname = hostnameFromUrl(url);
  const title = typeof source.title === "string" ? source.title.trim() : "";
  const publisher = typeof source.publisher === "string" ? source.publisher.trim() : "";
  const publishedAt = asDate(source.publishedAt)?.toISOString() ?? null;
  const description = typeof source.description === "string"
    ? source.description.trim()
    : typeof source.excerpt === "string"
      ? source.excerpt.trim()
      : "";

  const indicators = Object.freeze({
    secureTransport: new URL(url).protocol === "https:",
    titlePresent: title.length > 0,
    publisherIdentified: publisher.length > 0,
    publicationDateAvailable: publishedAt !== null,
    descriptionAvailable: description.length > 0
  });

  const availableMetadata = Object.values(indicators).filter(Boolean).length;
  const metadataCompleteness = availableMetadata / Object.keys(indicators).length;

  return Object.freeze({
    url,
    hostname,
    title,
    publisher: publisher || null,
    description,
    publishedAt,
    freshness: classifyFreshness(publishedAt, now),
    indicators,
    metadataCompleteness,
    limitations: Object.freeze([
      "Metadata completeness is not publisher credibility.",
      "HTTPS protects transport but does not prove that content is accurate.",
      "Publisher identity and editorial independence have not been independently verified.",
      "Search-result metadata may be incomplete or inaccurate."
    ])
  });
}

/**
 * Detect exact/near-exact URL duplicates and group results by hostname.
 * Same-host grouping is only a rough independence warning; different hosts
 * can share ownership or syndicate the same underlying report.
 */
export function analyzeSourceSet(sources = [], options = {}) {
  if (!Array.isArray(sources)) {
    throw new TypeError("sources must be an array");
  }

  const analyzed = sources.map((source) => analyzeSource(source, options));
  const seen = new Map();
  const hostnameCounts = new Map();

  const results = analyzed.map((source) => {
    const duplicateOf = seen.get(source.url) ?? null;
    if (!duplicateOf) seen.set(source.url, source.url);
    hostnameCounts.set(
      source.hostname,
      (hostnameCounts.get(source.hostname) ?? 0) + 1
    );
    return Object.freeze({
      ...source,
      duplicate: duplicateOf !== null,
      duplicateOf
    });
  });

  const hostGroups = [...hostnameCounts.entries()].map(([hostname, count]) =>
    Object.freeze({ hostname, count })
  );

  return Object.freeze({
    sources: Object.freeze(results),
    uniqueUrlCount: new Set(results.map((item) => item.url)).size,
    hostnameGroups: Object.freeze(hostGroups),
    independenceWarning:
      "Hostname diversity is not proof of independent reporting; ownership and shared-source relationships require separate verification."
  });
}
