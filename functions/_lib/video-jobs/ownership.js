const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Confirm that both referenced records belong to the authenticated member
 * and that the scene is part of the supplied project.
 *
 * Uses the member's bearer token and public anon key, so Supabase RLS remains
 * active. This helper intentionally fails closed on any lookup/network error.
 */
export async function verifyVideoJobOwnership({
  supabaseUrl,
  anonKey,
  token,
  userId,
  projectId,
  sceneId,
  fetchImpl = fetch
}) {
  if (
    typeof supabaseUrl !== "string" ||
    typeof anonKey !== "string" ||
    typeof token !== "string" ||
    !token ||
    !UUID_PATTERN.test(userId || "") ||
    !UUID_PATTERN.test(projectId || "") ||
    !UUID_PATTERN.test(sceneId || "")
  ) {
    return { ok: false, error: "INVALID_OWNERSHIP_CONTEXT" };
  }

  let baseUrl;
  try {
    baseUrl = new URL(supabaseUrl);
    if (!["https:", "http:"].includes(baseUrl.protocol) || baseUrl.username || baseUrl.password) {
      throw new Error("Invalid Supabase URL");
    }
  } catch {
    return { ok: false, error: "INVALID_SUPABASE_URL" };
  }

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token}`
  };
  const projectUrl = new URL("/rest/v1/drama_projects", baseUrl);
  projectUrl.searchParams.set("id", `eq.${projectId}`);
  projectUrl.searchParams.set("user_id", `eq.${userId}`);
  projectUrl.searchParams.set("select", "id");
  projectUrl.searchParams.set("limit", "1");

  const sceneUrl = new URL("/rest/v1/drama_scenes", baseUrl);
  sceneUrl.searchParams.set("id", `eq.${sceneId}`);
  sceneUrl.searchParams.set("project_id", `eq.${projectId}`);
  sceneUrl.searchParams.set("user_id", `eq.${userId}`);
  sceneUrl.searchParams.set("select", "id,project_id");
  sceneUrl.searchParams.set("limit", "1");

  try {
    const [projectResponse, sceneResponse] = await Promise.all([
      fetchImpl(projectUrl.toString(), { method: "GET", headers }),
      fetchImpl(sceneUrl.toString(), { method: "GET", headers })
    ]);

    if (!projectResponse.ok || !sceneResponse.ok) {
      return { ok: false, error: "OWNERSHIP_CHECK_UNAVAILABLE" };
    }

    const [projects, scenes] = await Promise.all([
      projectResponse.json(),
      sceneResponse.json()
    ]);

    if (!Array.isArray(projects) || projects.length !== 1) {
      return { ok: false, error: "PROJECT_NOT_FOUND" };
    }
    if (
      !Array.isArray(scenes) ||
      scenes.length !== 1 ||
      scenes[0]?.project_id !== projectId
    ) {
      return { ok: false, error: "SCENE_NOT_FOUND_IN_PROJECT" };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "OWNERSHIP_CHECK_UNAVAILABLE" };
  }
}
