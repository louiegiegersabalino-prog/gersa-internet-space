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

export async function createDefenseRequestDigest({ subjectId, capability, message, plan }) {
  const canonical = JSON.stringify({
    subjectId,
    capability,
    message,
    requiresHumanReview: plan?.requiresHumanReview === true,
    reversible: plan?.reversible !== false
  });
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

  return async ({ authorization, capability, message, plan } = {}) => {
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
