import { generateImageWithWorkersAI } from "../_lib/image-generation.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { getSupabaseConfig } from "./_lib/supabase-config.js";

export async function onRequestPost({ request, env }) {
  try {
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.error) {
      return Response.json({ error: supabaseConfig.error }, { status: 503 });
    }
    const { supabaseUrl, anonKey } = supabaseConfig;

    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return Response.json({ error: "Please sign in to use GERSA image generation." }, { status: 401 });
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` }
    });
    if (!authResponse.ok) {
      return Response.json({ error: "Your session is invalid. Please sign in again." }, { status: 401 });
    }

    let body;
    try { body = await request.json(); }
    catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Invalid request data." }, { status: 400 });
    }

    const prompt = body.prompt;
    if (typeof prompt !== "string" || !prompt.trim()) {
      return Response.json({ error: "Please enter a valid image prompt (maximum 4,000 characters)." }, { status: 400 });
    }
    if (prompt.length > 4000) {
      return Response.json({ error: "Please enter a valid image prompt (maximum 4,000 characters)." }, { status: 400 });
    }
    if (!env.AI || typeof env.AI.run !== "function") {
      return Response.json({ error: "GERSA image generation is not configured yet." }, { status: 503 });
    }

    const limitResponse = await enforceUsageLimit({ supabaseUrl, token, anonKey, action: "image" });
    if (limitResponse) return limitResponse;

    return Response.json(await generateImageWithWorkersAI({ prompt, env }));
  } catch (error) {
    console.error("[GERSA IMAGE ERROR]", { code: error?.code || "IMAGE_GENERATION_FAILED" });
    return Response.json(
      { error: "GERSA image generation is temporarily unavailable. Please try again." },
      { status: error?.code === "IMAGE_PROMPT_TOO_LONG" || error?.code === "IMAGE_PROMPT_INVALID" ? 400 : 502 }
    );
  }
}
