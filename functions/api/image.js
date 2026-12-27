import { generateImageForAuthenticatedUser, ImageGenerationError } from "../_lib/image-generation.js";
import { createOneBrain } from "../_lib/one-brain/core.js";
import { createCapabilityRegistry } from "../_lib/one-brain/capability-registry.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./_lib/supabase-config.js";

const MAX_PROMPT_LENGTH = 4000;

function safeRetryAfter(error) {
  const value = error?.headers instanceof Headers
    ? error.headers.get("Retry-After")
    : error?.headers?.["Retry-After"] ?? error?.headers?.["retry-after"];
  const seconds = typeof value === "string" ? Number(value) : NaN;
  return Number.isInteger(seconds) && seconds >= 1 && seconds <= 3600
    ? String(seconds)
    : null;
}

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

    // Keep this endpoint on the same orchestration path as chat and Drama.
    // The image handler owns its image-specific quota check before provider work.
    const prompt = body.prompt.trim();
    const brain = createOneBrain({
      understand: async () => ({
        primary_intent: "creation",
        original_input: `Create image: ${prompt}`,
        needs_user_clarification: false,
        clarification: { required: false },
        risk: { human_review_required: false, reversible: true },
        authority: { authorization_required: false }
      }),
      capabilities: createCapabilityRegistry([
        {
          id: "image_generation",
          execute: ({ message }) => generateImageForAuthenticatedUser({
            prompt: message, env, token, supabaseUrl, anonKey
          })
        }
      ])
    });

    const prepared = await brain.prepare({ message: prompt });
    if (prepared.kind !== "prepared") {
      return Response.json(
        { error: "GERSA image generation is not available for this request." },
        { status: 503 }
      );
    }
    const result = await prepared.execute();
    if (result.status !== "completed" || !result.output) {
      return Response.json(
        { error: "GERSA could not complete the image request." },
        { status: 502 }
      );
    }
    return Response.json(result.output);
  } catch (error) {
    console.error("[GERSA IMAGE ERROR]", {
      errorName: typeof error?.name === "string" ? error.name.slice(0, 80) : "Error",
      errorCode: typeof error?.code === "string" && /^[A-Z0-9_]{1,64}$/i.test(error.code)
        ? error.code.toUpperCase()
        : "UNCLASSIFIED_ERROR",
      httpStatus: Number.isInteger(error?.status) ? error.status : 502
    });

    const knownImageError = error instanceof ImageGenerationError;
    const retryAfter = safeRetryAfter(error);
    const headers = retryAfter ? { "Retry-After": retryAfter } : {};

    return Response.json(
      {
        error: knownImageError
          ? error.message
          : "GERSA could not generate the image. Please try again."
      },
      {
        status: Number.isInteger(error?.status) ? error.status : 502,
        headers
      }
    );
  }
}
