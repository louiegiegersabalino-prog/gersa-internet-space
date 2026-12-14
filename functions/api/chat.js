import { createProductionOneBrain } from "../_lib/one-brain/production.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./_lib/supabase-config.js";

const ALLOWED_PROVIDERS = [
  "gemini",
  "openai",
  "anthropic",
  "claude",
  "groq"
];

function responseForOneBrain(result) {
  if (result.status === "completed") {
    return {
      reply: result.output?.reply?.reply ?? "GERSA completed the request.",
      provider: result.output?.reply?.provider ?? null,
      capability: result.capability,
      oneBrainStatus: result.status,
      oneBrainVersion: result.version,
      ...(typeof result.output?.image === "string" ? {
        image: result.output.image,
        mimeType: result.output.mimeType,
        model: result.output.model
      } : {})
    };
  }

  const messages = {
    needs_clarification: "Hindi ko pa tiyak kung anong klaseng output ang kailangan mo. Maaari mo bang linawin ang gusto mong gawin ko?",
    capability_unavailable: "Nauunawaan ko ang hinihingi mo, pero hindi pa nakakabit ang capability na kailangan para magawa ito. Hindi ako magpapanggap na nagawa ko na.",
    pending_approval: "Kailangan muna ng awtorisadong human approval bago magpatuloy."
  };

  return {
    reply: messages[result.status] ?? "Hindi pa maiproseso ang request na ito.",
    provider: null,
    capability: result.capability,
    oneBrainStatus: result.status,
    oneBrainVersion: result.version
  };
}

export async function onRequestPost({ request, env }) {
  try {
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.errorCode) {
      console.error("[GERSA CONFIG ERROR]", { code: supabaseConfig.errorCode, route: "chat" });
      return Response.json({ error: SUPABASE_CONFIGURATION_ERROR }, { status: 503 });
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

    const brain = await createProductionOneBrain({
      provider, env, token, supabaseUrl, anonKey
    });
    const result = await brain.process({
      message: message.trim(),
      context: {
        ...(typeof body.sessionId === "string" ? { sessionId: body.sessionId.slice(0, 128) } : {}),
        ...(typeof body.projectId === "string" ? { projectId: body.projectId.slice(0, 128) } : {})
      }
    });

    return Response.json(responseForOneBrain(result));
  } catch (err) {
    console.error("[GERSA AI ERROR]", err);

    // Keep provider diagnostics in server logs only. Never expose internal
    // provider errors, model details, or configuration information to members.
    return Response.json(
      {
        error: err?.name === "ImageGenerationError"
          ? err.message
          : "GERSA AI is temporarily unavailable. Please try again."
      },
      {
        status: Number.isInteger(err?.status) ? err.status : 502,
        headers: err?.headers || {}
      }
    );
  }
}
