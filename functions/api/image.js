import { generateImageForAuthenticatedUser, ImageGenerationError } from "../_lib/image-generation.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./_lib/supabase-config.js";
import { readJsonBody } from "./_lib/request-body.js";
import { createPlatformSpendGuard } from "./_lib/platform-spend-guard.js";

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
    const serviceRoleKey = typeof env?.SUPABASE_SERVICE_ROLE_KEY === "string"
      ? env.SUPABASE_SERVICE_ROLE_KEY.trim()
      : "";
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
    const authUser = await authResponse.json();
    if (typeof authUser?.id !== "string" || !authUser.id) {
      return Response.json({ error: "Your session is invalid. Please sign in again." }, { status: 401 });
    }

    const parsedBody = await readJsonBody(request, 16 * 1024);
    if (!parsedBody.ok) {
      return Response.json(
        { error: parsedBody.reason === "too_large" ? "Request body is too large." : "Invalid request body." },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.value;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Invalid request data." }, { status: 400 });
    }
    if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > MAX_PROMPT_LENGTH) {
      return Response.json({
        error: "Please enter a valid image prompt (maximum 4,000 characters)."
      }, { status: 400 });
    }

    const spendGuard = createPlatformSpendGuard({
      env, supabaseUrl, serviceRoleKey, userId: authUser.id
    });
    const result = await generateImageForAuthenticatedUser({
      prompt: body.prompt, env, token, supabaseUrl, anonKey, spendGuard
    });
    return Response.json(result);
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
