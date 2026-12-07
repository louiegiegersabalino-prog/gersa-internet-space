
import { runEngine } from "../_lib/engines/index.js";

const ALLOWED_PROVIDERS = [
  "gemini",
  "openai",
  "anthropic",
  "claude",
  "groq"
];

export async function onRequestPost({ request, env }) {
  try {
    // Check Supabase configuration
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return Response.json(
        { error: "GERSA AI configuration is incomplete." },
        { status: 503 }
      );
    }

    // Verify member session
    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return Response.json(
        { error: "Please sign in to use GERSA AI." },
        { status: 401 }
      );
    }

    const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

    const authResponse = await fetch(
      `${supabaseUrl}/auth/v1/user`,
      {
        method: "GET",
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!authResponse.ok) {
      return Response.json(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    // Read request body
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

    // Validate message
    const message = body.message;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 10000
    ) {
      return Response.json(
        { error: "Please enter a valid message." },
        { status: 400 }
      );
    }

    // Select AI provider
    let provider;

    if (
      body.provider === undefined ||
      body.provider === null ||
      body.provider === ""
    ) {
      provider = (env.DEFAULT_AI_PROVIDER || "gemini")
        .toLowerCase()
        .trim();
    } else {
      if (typeof body.provider !== "string") {
        return Response.json(
          { error: "Invalid AI provider." },
          { status: 400 }
        );
      }

      provider = body.provider.toLowerCase().trim();
    }

    if (!ALLOWED_PROVIDERS.includes(provider)) {
      return Response.json(
        { error: "This AI provider is not supported." },
        { status: 400 }
      );
    }

    // Run selected AI engine
    const reply = await runEngine({
      provider,
      message: message.trim(),
      env
    });

    return Response.json({
      reply,
      provider
    });

  } catch (err) {
    console.error("[GERSA AI ERROR]", err);

    const genericMessage = "GERSA AI is temporarily unavailable. Please try again.";
    const diagnosticsEnabled = env.GERSA_DEBUG_ERRORS === "true";

    if (diagnosticsEnabled) {
      const rawMessage = err instanceof Error
        ? err.message
        : "Unknown server error";
      const safeMessage = rawMessage
        .slice(0, 300)
        .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]")
        .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]");

      return Response.json(
        {
          error: `GERSA diagnostic: ${safeMessage}`
        },
        { status: 502 }
      );
    }

    return Response.json(
      { error: genericMessage },
      { status: 502 }
    );
  }
}
