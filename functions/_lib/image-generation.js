import { IMAGE_MODEL } from "./image-model.js";
import { enforceUsageLimit } from "../api/_lib/usage-limit.js";

export class ImageGenerationError extends Error {
  constructor(message, status = 502, headers = {}) {
    super(message);
    this.name = "ImageGenerationError";
    this.status = status;
    this.headers = headers;
  }
}

/** Generate an image only for a session already authenticated by the caller. */
export async function generateImageForAuthenticatedUser({
  prompt,
  env,
  token,
  supabaseUrl,
  anonKey,
  spendGuard
} = {}) {
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 4000) {
    throw new ImageGenerationError("Please enter a valid image prompt (maximum 4,000 characters).", 400);
  }
  if (!env?.AI || typeof env.AI.run !== "function") {
    throw new ImageGenerationError("GERSA image generation is not configured yet.", 503);
  }

  const limitResponse = await enforceUsageLimit({
    supabaseUrl, token, anonKey, action: "image"
  });
  if (limitResponse) {
    let message = "GERSA image usage limit reached. Please try again later.";
    try {
      const body = await limitResponse.clone().json();
      if (typeof body?.error === "string") message = body.error;
    } catch {}
    const retryAfter = limitResponse.headers.get("Retry-After");
    throw new ImageGenerationError(
      message,
      limitResponse.status || 429,
      retryAfter ? { "Retry-After": retryAfter } : {}
    );
  }

  if (typeof spendGuard === "function") {
    try {
      await spendGuard({
        provider: "cloudflare-workers-ai",
        model: IMAGE_MODEL,
        capability: "image_generation"
      });
    } catch (error) {
      const status = error?.statusCode === 429 ? 429 : 503;
      throw new ImageGenerationError(
        status === 429
          ? "GERSA's shared monthly AI spending limit has been reached."
          : "GERSA's shared monthly AI spending guard is unavailable.",
        status
      );
    }
  }

  const form = new FormData();
  form.append("prompt", prompt.trim());
  form.append("width", "1024");
  form.append("height", "1024");
  const formResponse = new Response(form);
  let result;
  try {
    result = await env.AI.run(IMAGE_MODEL, {
      multipart: {
        body: formResponse.body,
        contentType: formResponse.headers.get("content-type")
      }
    });
  } catch {
    throw new ImageGenerationError("GERSA could not generate the image. Please try again.", 502);
  }

  if (!result || typeof result.image !== "string" || !result.image) {
    throw new ImageGenerationError("GERSA could not generate the image. Please try again.", 502);
  }
  return { image: result.image, mimeType: "image/png", model: IMAGE_MODEL };
}
