import { runEngine } from "../../_lib/engines/index.js";
import {
  buildDramaGenerationMessage,
  isAllowedDramaProvider,
  normalizeDramaPackage
} from "../../_lib/drama-creator.js";
import { normalizeDramaProductionProfile } from "../../_lib/drama-production-profile.js";

function jsonError(message, status) {
  return Response.json({ error: message }, { status });
}

async function supabaseRequest(url, token, anonKey, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
}

async function insertRows({ supabaseUrl, token, anonKey, table, rows }) {
  const response = await supabaseRequest(
    `${supabaseUrl}/rest/v1/${table}`,
    token,
    anonKey,
    {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(rows)
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    console.error(`[GERSA DRAMA] Failed to save ${table}:`, response.status, detail);
    throw new Error(`Could not save generated drama ${table}.`);
  }

  return response.json();
}

export async function onRequestPost({ request, env }) {
  let supabaseUrl = "";
  let token = "";
  let userId = "";
  let projectId = "";

  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return jsonError("GERSA Drama Creator configuration is incomplete.", 503);
    }

    const authHeader = request.headers.get("Authorization") || "";
    token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return jsonError("Please sign in to create a GERSA drama.", 401);
    }

    supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");
    const authResponse = await supabaseRequest(
      `${supabaseUrl}/auth/v1/user`,
      token,
      env.SUPABASE_ANON_KEY
    );
    if (!authResponse.ok) {
      return jsonError("Your session is invalid. Please sign in again.", 401);
    }

    const user = await authResponse.json();
    userId = user?.id || "";
    if (!userId) {
      return jsonError("Unable to verify your GERSA member account.", 401);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid request body.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid request data.", 400);
    }

    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (!prompt) {
      return jsonError("Please describe the drama you want to create.", 400);
    }

    const provider = body.provider === undefined || body.provider === null || body.provider === ""
      ? (env.DEFAULT_AI_PROVIDER || "gemini").toLowerCase().trim()
      : (typeof body.provider === "string" ? body.provider.toLowerCase().trim() : "");

    if (!isAllowedDramaProvider(provider)) {
      return jsonError("This AI provider is not supported.", 400);
    }

    const language = typeof body.language === "string" ? body.language.trim() : "";
    const visualStyle = typeof body.visualStyle === "string" ? body.visualStyle.trim() : "";
    let productionProfile;
    try {
      productionProfile = normalizeDramaProductionProfile({
        productionMode: body.productionMode,
        durationPreset: body.durationPreset,
        sceneCount: body.sceneCount
      });
    } catch (profileError) {
      return jsonError(profileError.message || "Invalid drama production settings.", 400);
    }

    const engineResult = await runEngine({
      provider,
      message: buildDramaGenerationMessage({
        prompt,
        language,
        visualStyle,
        sceneCount: productionProfile.sceneCount,
        productionProfile
      }),
      env
    });
    const drama = normalizeDramaPackage(engineResult.reply, productionProfile);

    const [project] = await insertRows({
      supabaseUrl, token, anonKey: env.SUPABASE_ANON_KEY,
      table: "drama_projects",
      rows: [{ ...drama.project, user_id: userId }]
    });
    projectId = project?.id || "";
    if (!projectId) {
      throw new Error("GERSA could not confirm the saved drama project.");
    }

    const [episode] = await insertRows({
      supabaseUrl, token, anonKey: env.SUPABASE_ANON_KEY,
      table: "drama_episodes",
      rows: [{ ...drama.episode, project_id: projectId, user_id: userId }]
    });

    const savedCharacters = await insertRows({
      supabaseUrl, token, anonKey: env.SUPABASE_ANON_KEY,
      table: "drama_characters",
      rows: drama.characters.map(character => ({
        ...character,
        project_id: projectId,
        user_id: userId
      }))
    });

    const savedScenes = await insertRows({
      supabaseUrl, token, anonKey: env.SUPABASE_ANON_KEY,
      table: "drama_scenes",
      rows: drama.scenes.map(scene => ({
        ...scene,
        project_id: projectId,
        episode_id: episode.id,
        user_id: userId
      }))
    });

    return Response.json({
      success: true,
      project: { id: project.id, ...drama.project },
      episode: { id: episode.id, ...drama.episode },
      characters: savedCharacters,
      scenes: savedScenes,
      provider: engineResult.provider
    }, { status: 201 });
  } catch (error) {
    console.error("[GERSA DRAMA GENERATION ERROR]", error);

    // Remove a partially-created project and its children if a later insert fails.
    if (projectId && supabaseUrl && token && userId) {
      try {
        await supabaseRequest(
          `${supabaseUrl}/rest/v1/drama_projects?id=eq.${encodeURIComponent(projectId)}&user_id=eq.${encodeURIComponent(userId)}`,
          token,
          env.SUPABASE_ANON_KEY,
          { method: "DELETE" }
        );
      } catch (cleanupError) {
        console.error("[GERSA DRAMA CLEANUP ERROR]", cleanupError);
      }
    }

    return jsonError("GERSA could not complete the drama project. Please try again.", 502);
  }
}
