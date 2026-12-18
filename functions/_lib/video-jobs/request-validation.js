const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// The database column is UUID, so validate the exact same contract here.
const IDEMPOTENCY_PATTERN = UUID_PATTERN;
const ALLOWED_KEYS = new Set(["project_id", "scene_id", "idempotency_key"]);

/**
 * Validates the deliberately small browser-to-server video job contract.
 * Authentication, ownership, quota reservation and provider selection must
 * still be enforced by the server endpoint; this helper does not do those.
 */
export function validateVideoJobRequest(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "INVALID_BODY" };
  }

  const prototype = Object.getPrototypeOf(payload);
  if (prototype !== Object.prototype && prototype !== null) {
    return { ok: false, error: "INVALID_BODY" };
  }

  const keys = Object.keys(payload);
  if (keys.some(key => !ALLOWED_KEYS.has(key))) {
    return { ok: false, error: "UNSUPPORTED_FIELD" };
  }

  const { project_id: projectId, scene_id: sceneId, idempotency_key: idempotencyKey } = payload;
  if (typeof projectId !== "string" || !UUID_PATTERN.test(projectId)) {
    return { ok: false, error: "INVALID_PROJECT_ID" };
  }
  if (typeof sceneId !== "string" || !UUID_PATTERN.test(sceneId)) {
    return { ok: false, error: "INVALID_SCENE_ID" };
  }
  if (typeof idempotencyKey !== "string" || !IDEMPOTENCY_PATTERN.test(idempotencyKey)) {
    return { ok: false, error: "INVALID_IDEMPOTENCY_KEY" };
  }

  return {
    ok: true,
    value: {
      project_id: projectId.toLowerCase(),
      scene_id: sceneId.toLowerCase(),
      idempotency_key: idempotencyKey
    }
  };
}
