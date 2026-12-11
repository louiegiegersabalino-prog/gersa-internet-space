import { IMAGE_MODEL } from "../_lib/image-model.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { getSupabaseConfig } from "./_lib/supabase-config.js";

const MAX_PROMPT_LENGTH = 4000;

export async function onRequestPost({ request, env }) {
  try {
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.error) {
      return Response.json(
        { error: supabaseConfig.error },
        { status: 503 }
      );
    }
    const { supabaseUrl, anonKey } = supabaseConfig;

    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return Response.json(
        { error: "Please sign in to use GERSA image generation." },
        { status: 401 }
      );
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`
      }
    });

    if (!authResponse.ok) {
      return Response.json(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

    const prompt = body.prompt;
    if (
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > MAX_PROMPT_LENGTH
    ) {
      return Response.json(
        { error: "Please enter a valid image prompt (maximum 4,000 characters)." },
        { status: 400 }
      );
    }

    if (!env.AI || typeof env.AI.run !== "function") {
      return Response.json(
        { error: "GERSA image generation is not configured yet." },
        { status: 503 }
      );
    }

    const limitResponse = await enforceUsageLimit({
      supabaseUrl,
      token,
      anonKey,
      action: "image"
    });
    if (limitResponse) return limitResponse;

    // FLUX.2 Klein requires multipart/form-data, even for text-only prompts.
    const form = new FormData();
    form.append("prompt", prompt.trim());
    form.append("width", "1024");
    form.append("height", "1024");

    // Response serializes FormData and supplies the required multipart boundary.
    const formResponse = new Response(form);
    const result = await env.AI.run(IMAGE_MODEL, {
      multipart: {
        body: formResponse.body,
        contentType: formResponse.headers.get("content-type")
      }
    });

    if (!result || typeof result.image !== "string" || !result.image) {
      console.error("[GERSA IMAGE] Workers AI returned an unexpected image response.");
      return Response.json(
        { error: "GERSA could not generate the image. Please try again." },
        { status: 502 }
      );
    }

    return Response.json({
      image: result.image,
      mimeType: "image/png",
      model: IMAGE_MODEL
    });
  } catch (error) {
    console.error("[GERSA IMAGE ERROR]", error);
    return Response.json(
      { error: "GERSA image generation is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
