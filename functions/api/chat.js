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
const CHAT_PROCESSING_ERROR = "Hindi muna maiproseso ang mensahe mo. Pakisubukan ulit mamaya.";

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

function withRequestId(response, requestId) {
  const headers = new Headers(response.headers);
  headers.set("X-Request-Id", requestId);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export async function onRequestPost({ request, env }) {
  const requestId = crypto.randomUUID();
  let stage = "request_received";
  const markStage = nextStage => {
    stage = nextStage;
    console.info("[GERSA CHAT]", { requestId, stage });
  };
  const jsonResponse = (body, init = {}) =>
    withRequestId(Response.json(body, init), requestId);

  try {
    markStage("configuration");
    const supabaseConfig = getSupabaseConfig(env);
    if (supabaseConfig.errorCode) {
      console.error("[GERSA CHAT ERROR]", {
        requestId, stage, code: supabaseConfig.errorCode, httpStatus: 503
      });
      return jsonResponse({ error: SUPABASE_CONFIGURATION_ERROR }, { status: 503 });
    }
    const { supabaseUrl, anonKey } = supabaseConfig;

    markStage("authentication");
    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return jsonResponse(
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
      return jsonResponse(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    markStage("request_validation");
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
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
      return jsonResponse(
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
        return jsonResponse(
          { error: "Invalid AI provider." },
          { status: 400 }
        );
      }
      provider = body.provider.toLowerCase().trim();
    }

    if (!ALLOWED_PROVIDERS.includes(provider)) {
      return jsonResponse(
        { error: "This AI provider is not supported." },
        { status: 400 }
      );
    }

    markStage("quota_check");
    const limitResponse = await enforceUsageLimit({
      supabaseUrl,
      token,
      anonKey,
      action: "chat"
    });
    if (limitResponse) return withRequestId(limitResponse, requestId);

    markStage("one_brain_processing");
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

    markStage("completed");
    return jsonResponse(responseForOneBrain(result));
  } catch (err) {
    console.error("[GERSA CHAT ERROR]", {
      requestId,
      stage,
      errorName: typeof err?.name === "string" ? err.name.slice(0, 80) : "Error",
      errorCode: typeof err?.code === "string" && /^[A-Z0-9_]{1,64}$/i.test(err.code)
        ? err.code.toUpperCase()
        : "UNCLASSIFIED_ERROR",
      httpStatus: Number.isInteger(err?.status) ? err.status : 502
    });

    // Keep provider diagnostics in server logs only. Never expose internal
    // provider errors, model details, or configuration information to members.
    const retryAfterValue =
      err?.headers instanceof Headers
        ? err.headers.get("Retry-After")
        : err?.headers?.["Retry-After"] ?? err?.headers?.["retry-after"];
    const retryAfterSeconds = typeof retryAfterValue === "string"
      ? Number(retryAfterValue)
      : NaN;
    const safeHeaders = Number.isInteger(retryAfterSeconds) &&
      retryAfterSeconds >= 1 && retryAfterSeconds <= 3600
        ? { "Retry-After": String(retryAfterSeconds) }
        : {};

    return jsonResponse(
      {
        error: err?.name === "ImageGenerationError"
          ? err.message
          : CHAT_PROCESSING_ERROR,
        referenceId: requestId
      },
      {
        status: Number.isInteger(err?.status) ? err.status : 502,
        headers: safeHeaders
      }
    );
  }
}
