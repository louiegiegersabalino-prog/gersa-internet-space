import { IMAGE_MODEL } from "./image-model.js";

export const MAX_IMAGE_PROMPT_LENGTH = 4000;

export async function generateImageWithWorkersAI({
  prompt,
  env,
  runAI = env?.AI
} = {}) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    const error = new TypeError("A non-empty image prompt is required.");
    error.code = "IMAGE_PROMPT_INVALID";
    throw error;
  }

  if (prompt.length > MAX_IMAGE_PROMPT_LENGTH) {
    const error = new RangeError("Image prompts must be 4,000 characters or fewer.");
    error.code = "IMAGE_PROMPT_TOO_LONG";
    throw error;
  }

  if (!runAI || typeof runAI.run !== "function") {
    const error = new Error("GERSA image generation is not configured yet.");
    error.code = "IMAGE_GENERATION_UNAVAILABLE";
    throw error;
  }

  // FLUX.2 Klein requires multipart/form-data, even for text-only prompts.
  const form = new FormData();
  form.append("prompt", prompt.trim());
  form.append("width", "1024");
  form.append("height", "1024");

  // Response serializes FormData and supplies the required multipart boundary.
  const formResponse = new Response(form);
  const result = await runAI.run(IMAGE_MODEL, {
    multipart: {
      body: formResponse.body,
      contentType: formResponse.headers.get("content-type")
    }
  });

  if (!result || typeof result.image !== "string" || !result.image) {
    const error = new Error("Workers AI returned an unexpected image response.");
    error.code = "IMAGE_GENERATION_INVALID_RESPONSE";
    throw error;
  }

  return {
    image: result.image,
    mimeType: "image/png",
    model: IMAGE_MODEL
  };
}
