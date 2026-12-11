import { runEngine } from "../_lib/engines/index.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { getSupabaseConfig } from "./_lib/supabase-config.js";

const ALLOWED_PROVIDERS = [
  "gemini",
  "openai",
  "anthropic",
  "claude",
  "groq"
];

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
        { error: "Please sign in to use GERSA AI." },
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

    const limitResponse = await enforceUsageLimit({
      supabaseUrl,
      token,
      anonKey,
      action: "chat"
    });
    if (limitResponse) return limitResponse;

    const result = await runEngine({
      provider,
      message: message.trim(),
      env
    });

    return Response.json({
      reply: result.reply,
      provider: result.provider
    });
  } catch (err) {
    console.error("[GERSA AI ERROR]", err);

    // Keep provider diagnostics in server logs only. Never expose internal
    // provider errors, model details, or configuration information to members.
    return Response.json(
      { error: "GERSA AI is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
