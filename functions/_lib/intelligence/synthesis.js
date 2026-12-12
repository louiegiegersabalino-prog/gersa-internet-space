import { CLAIM_STATUSES } from "./contracts.js";

const DEFAULT_LIMITATIONS = Object.freeze([
  "This synthesis reflects only the supplied claims and evidence.",
  "A citation identifies a source; it does not independently prove that a claim is true.",
  "Claims marked unverified or partially verified require further review."
]);

function requireArray(value, field) {
  if (!Array.isArray(value)) throw new TypeError(field + " must be an array");
  return value;
}

/**
 * Deterministically assembles reviewed research into a traceable answer.
 * It does not generate new factual claims or upgrade verification statuses.
 */
export function synthesizeResearchAnswer({
  title = "Research summary",
  claims,
  evidence,
  limitations = []
} = {}) {
  if (typeof title !== "string" || !title.trim()) throw new TypeError("title must be a non-empty string");
  requireArray(claims, "claims");
  requireArray(evidence, "evidence");
  requireArray(limitations, "limitations");

  const evidenceById = new Map();
  for (const item of evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim()) throw new TypeError("Every evidence item needs an id");
    if (typeof item.url !== "string" || !/^https?:\/\//i.test(item.url)) throw new TypeError("Every evidence item needs an HTTP(S) URL");
    evidenceById.set(item.id, item);
  }

  const buckets = {
    verified: [],
    uncertain: [],
    conflicting: [],
    outdated: []
  };
  const usedEvidence = new Map();

  for (const claim of claims) {
    if (!claim || typeof claim.text !== "string" || !claim.text.trim()) throw new TypeError("Every claim needs non-empty text");
    if (!CLAIM_STATUSES.includes(claim.status)) throw new TypeError("Unsupported claim status");
    const ids = Array.isArray(claim.evidenceIds) ? [...new Set(claim.evidenceIds)] : [];
    const citations = [];
    for (const id of ids) {
      const source = evidenceById.get(id);
      if (!source) continue;
      if (!usedEvidence.has(id)) usedEvidence.set(id, source);
      citations.push(id);
    }
    const item = Object.freeze({
      id: claim.id ?? null,
      text: claim.text.trim(),
      status: claim.status,
      evidenceIds: Object.freeze(citations),
      citationRequired: claim.status === "verified" && citations.length === 0
    });
    const bucket = claim.status === "verified" ? "verified"
      : claim.status === "contradicted" ? "conflicting"
      : claim.status === "outdated" ? "outdated" : "uncertain";
    buckets[bucket].push(item);
  }

  const sources = [...usedEvidence.entries()].map(([id, source], index) => Object.freeze({
    citation: index + 1,
    evidenceId: id,
    title: typeof source.title === "string" && source.title.trim() ? source.title.trim() : source.url,
    publisher: typeof source.publisher === "string" ? source.publisher : "",
    url: source.url,
    publishedAt: source.publishedAt ?? null
  }));
  const citationNumbers = new Map(sources.map((source) => [source.evidenceId, source.citation]));
  const sections = [
    ["Verified findings", buckets.verified],
    ["Uncertain / partially verified", buckets.uncertain],
    ["Conflicting findings", buckets.conflicting],
    ["Outdated findings", buckets.outdated]
  ];
  const lines = ["# " + title.trim(), ""];
  for (const [heading, items] of sections) {
    if (!items.length) continue;
    lines.push("## " + heading);
    for (const item of items) {
      const refs = item.evidenceIds.map((id) => "[" + citationNumbers.get(id) + "]").join(" ");
      lines.push("- " + item.text + (refs ? " " + refs : ""));
    }
    lines.push("");
  }
  if (!sources.length) lines.push("No traceable sources were attached to the supplied claims.", "");
  if (sources.length) {
    lines.push("## Sources");
    for (const source of sources) {
      const publisher = source.publisher ? " — " + source.publisher : "";
      lines.push("[" + source.citation + "] " + source.title + publisher + ": " + source.url);
    }
    lines.push("");
  }
  const allLimitations = [...new Set([...DEFAULT_LIMITATIONS, ...limitations.filter((x) => typeof x === "string" && x.trim())])];
  lines.push("## Limitations", ...allLimitations.map((item) => "- " + item));

  return Object.freeze({
    title: title.trim(),
    answer: lines.join("\n"),
    claims: Object.freeze(Object.fromEntries(Object.entries(buckets).map(([key, value]) => [key, Object.freeze(value)]))),
    sources: Object.freeze(sources),
    limitations: Object.freeze(allLimitations),
    generatedFromSuppliedEvidenceOnly: true
  });
}
