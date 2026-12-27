const MAX_DECISION_TOKEN_LENGTH = 4096;
const MAX_DECISION_LIFETIME_MS = 5 * 60 * 1000;

function readDefenseEndpoint(env) {
  if (
    typeof env?.GERSA_DEFENSE_URL !== "string" ||
    typeof env?.GERSA_DEFENSE_SERVICE_TOKEN !== "string" ||
    !env.GERSA_DEFENSE_SERVICE_TOKEN.trim()
  ) return null;

  try {
    const url = new URL(env.GERSA_DEFENSE_URL);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) return null;
    return { url: url.toString(), serviceToken: env.GERSA_DEFENSE_SERVICE_TOKEN.trim() };
  } catch {
    return null;
  }
}

function canonicalize(value, depth = 0) {
  if (depth > 12) throw new TypeError("Approval context is too deeply nested.");
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value)) {
    if (value.length > 128) throw new TypeError("Approval context contains too many items.");
    return value.map(item => canonicalize(item, depth + 1));
  }
  if (typeof value === "object") {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError("Approval context must contain plain JSON objects.");
    }
    const result = Object.create(null);
    for (const key of Object.keys(value).sort()) {
      result[key] = canonicalize(value[key], depth + 1);
    }
    return result;
  }
  throw new TypeError("Approval context contains an unsupported value.");
}

/**
 * Binds approval to every value that can affect capability execution.
 * Stable key ordering prevents equivalent JSON objects from hashing differently.
 */
export async function createDefenseRequestDigest({
  subjectId,
  capability,
  message,
  context = null,
  understanding = null,
  plan = null
}) {
  const canonical = JSON.stringify(canonicalize({
    subjectId,
    capability,
    message,
    context,
    understanding,
    plan
  }));
  const bytes = new TextEncoder().encode(canonical);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Verifies a one-time approval token with the separately operated GERSA Defense
 * authority. No client-provided boolean or metadata is trusted. Missing config,
 * network errors, mismatched claims, expired decisions, and replayed tokens all
 * fail closed. The Defense service must atomically consume the decision token.
 */
export function createGersaDefenseVerifier({
  env,
  userId,
  fetchImpl = fetch,
  now = () => Date.now()
} = {}) {
  const endpoint = readDefenseEndpoint(env);

  return async ({
    authorization,
    capability,
    message,
    context = null,
    understanding = null,
    plan = null
  } = {}) => {
    if (
      !endpoint ||
      typeof userId !== "string" ||
      !userId ||
      typeof authorization !== "string" ||
      !authorization.trim() ||
      authorization.length > MAX_DECISION_TOKEN_LENGTH ||
      typeof capability !== "string" ||
      typeof message !== "string"
    ) return false;

    let requestDigest;
    try {
      requestDigest = await createDefenseRequestDigest({
        subjectId: userId,
        capability,
        message,
        context,
        understanding,
        plan
      });
    } catch {
      return false;
    }

    let response;
    try {
      response = await fetchImpl(endpoint.url, {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: `Bearer ${endpoint.serviceToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          decisionToken: authorization.trim(),
          subjectId: userId,
          capability,
          requestDigest,
          plan: {
            requiresHumanReview: plan?.requiresHumanReview === true,
            reversible: plan?.reversible !== false
          }
        })
      });
    } catch {
      return false;
    }

    if (!response.ok) return false;

    let decision;
    try {
      decision = await response.json();
    } catch {
      return false;
    }

    const expiresAt = typeof decision?.expiresAt === "string"
      ? Date.parse(decision.expiresAt)
      : NaN;
    const remainingLifetime = expiresAt - now();

    return decision?.decision === "approved" &&
      decision?.consumed === true &&
      decision?.subjectId === userId &&
      decision?.capability === capability &&
      decision?.requestDigest === requestDigest &&
      typeof decision?.decisionId === "string" &&
      decision.decisionId.length >= 8 &&
      decision.decisionId.length <= 160 &&
      Number.isFinite(expiresAt) &&
      remainingLifetime > 0 &&
      remainingLifetime <= MAX_DECISION_LIFETIME_MS;
  };
}

export { MAX_DECISION_TOKEN_LENGTH, MAX_DECISION_LIFETIME_MS };
