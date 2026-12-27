export const ONE_BRAIN_VERSION = "0.1.0-foundation";

export const ONE_BRAIN_STATUSES = Object.freeze([
  "completed",
  "needs_clarification",
  "capability_unavailable",
  "pending_approval"
]);

export const ONE_BRAIN_CAPABILITIES = Object.freeze([
  "conversation",
  "research",
  "planning",
  "creative",
  "drama_generation",
  "technical",
  "analysis",
  "decision_support",
  "system",
  "image_generation",
  "video_generation",
  "code_generation",
  "sketching",
  "drawing",
  "lettering",
  "audio",
  "document_creation",
  "three_d_design",
  "automation"
]);

export function validateOneBrainMessage(message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new TypeError("One Brain message must be a non-empty string.");
  }
  if (message.length > 10000) {
    throw new RangeError("One Brain message exceeds the 10,000 character limit.");
  }
  return message.trim();
}

export function createOneBrainResult({
  status,
  capability = null,
  understanding = null,
  plan = null,
  output = null,
  reason = null
}) {
  if (!ONE_BRAIN_STATUSES.includes(status)) {
    throw new TypeError("Unsupported One Brain result status.");
  }

  if (capability !== null && !ONE_BRAIN_CAPABILITIES.includes(capability)) {
    throw new TypeError("Unsupported One Brain capability.");
  }

  return Object.freeze({
    version: ONE_BRAIN_VERSION,
    status,
    capability,
    understanding,
    plan,
    output,
    reason
  });
}
