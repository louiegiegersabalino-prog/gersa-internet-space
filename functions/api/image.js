import { generateImageForAuthenticatedUser } from "../_lib/image-generation.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./_lib/supabase-config.js";

const MAX_PROMPT_LENGTH = 4000;

export async function onRequestPost({ request, env }) {
  try {
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.errorCode) {
      console.error("[GERSA CONFIG ERROR]", { code: supabaseConfig.errorCode, route: "image" });
      return Response.json({ error: SUPABASE_CONFIGURATION_ERROR }, { status: 503 });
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
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Invalid request data." }, { status: 400 });
    }
    if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > MAX_PROMPT_LENGTH) {
      return Response.json({
        error: "Please enter a valid image prompt (maximum 4,000 characters)."
      }, { status: 400 });
    }

    const result = await generateImageForAuthenticatedUser({
      prompt: body.prompt, env, token, supabaseUrl, anonKey
    });
    return Response.json(result);
  } catch (error) {
    console.error("[GERSA IMAGE ERROR]", error);
    return Response.json(
      { error: error?.name === "ImageGenerationError"
        ? error.message
        : SUPABASE_CONFIGURATION_ERROR },
      {
        status: Number.isInteger(error?.status) ? error.status : 502,
        headers: error?.headers || {}
      }
    );
  }
}
