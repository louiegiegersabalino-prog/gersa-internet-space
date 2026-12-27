import { createProductionOneBrain } from "../_lib/one-brain/production.js";
import { enforceUsageLimit } from "./_lib/usage-limit.js";
import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "./_lib/supabase-config.js";
import { persistAssistantMessage } from "./_lib/assistant-message-storage.js";
import { resolveChatProvider } from "./_lib/provider-policy.js";
import { readJsonBody } from "./_lib/request-body.js";
import { createPlatformSpendGuard } from "./_lib/platform-spend-guard.js";
import { MAX_DECISION_TOKEN_LENGTH } from "../_lib/one-brain/gersa-defense-verifier.js";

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

const CONVERSATION_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function loadConversationHistory({ supabaseUrl, anonKey, token, userId, conversationId, currentMessage, currentMessageId }) {
  if (!CONVERSATION_ID_PATTERN.test(conversationId)) return null;

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token}`
  };
  const conversationUrl = new URL(`${supabaseUrl}/rest/v1/ai_conversations`);
  conversationUrl.searchParams.set("id", `eq.${conversationId}`);
  conversationUrl.searchParams.set("user_id", `eq.${userId}`);
  conversationUrl.searchParams.set("select", "id");
  conversationUrl.searchParams.set("limit", "1");

  const conversationResponse = await fetch(conversationUrl.toString(), { headers });
  if (!conversationResponse.ok) throw new Error("Conversation ownership check failed.");
  const conversations = await conversationResponse.json();
  if (!Array.isArray(conversations) || conversations.length !== 1) return null;

  const messagesUrl = new URL(`${supabaseUrl}/rest/v1/ai_messages`);
  messagesUrl.searchParams.set("conversation_id", `eq.${conversationId}`);
  messagesUrl.searchParams.set("user_id", `eq.${userId}`);
  messagesUrl.searchParams.set("select", "id,role,content,created_at");
  messagesUrl.searchParams.set("order", "created_at.desc");
  messagesUrl.searchParams.set("limit", "12");

  const messagesResponse = await fetch(messagesUrl.toString(), { headers });
  if (!messagesResponse.ok) throw new Error("Conversation history could not be loaded.");
  const rows = await messagesResponse.json();
  if (!Array.isArray(rows)) throw new Error("Conversation history response was invalid.");

  const recent = rows
    .filter(row => ["user", "assistant"].includes(row?.role) && typeof row.content === "string")
    .slice(0, 12);

  // The UI saves the current user turn before calling this endpoint.
  // Prefer its exact database ID so an older identical prompt is never removed.
  const currentTurnIndex = currentMessageId
    ? recent.findIndex(row =>
        row.id === currentMessageId &&
        row.role === "user" &&
        row.content === currentMessage
      )
    : recent.findIndex(row =>
        row.role === "user" && row.content === currentMessage
      );
  if (currentTurnIndex !== -1) recent.splice(currentTurnIndex, 1);

  const normalized = recent.reverse().map(row => ({
    role: row.role,
    content: row.content.slice(0, 6000)
  }));

  let totalCharacters = normalized.reduce((sum, item) => sum + item.content.length, 0);
  while (normalized.length && totalCharacters > 18000) {
    totalCharacters -= normalized.shift().content.length;
  }
  return normalized;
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
    const serviceRoleKey = typeof env?.SUPABASE_SERVICE_ROLE_KEY === "string"
      ? env.SUPABASE_SERVICE_ROLE_KEY.trim()
      : "";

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
    const authUser = await authResponse.json();
    if (typeof authUser?.id !== "string" || !authUser.id) {
      return jsonResponse(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    const spendGuard = createPlatformSpendGuard({
      env, supabaseUrl, serviceRoleKey, userId: authUser.id
    });

    markStage("request_validation");
    const parsedBody = await readJsonBody(request, 64 * 1024);
    if (!parsedBody.ok) {
      return jsonResponse(
        { error: parsedBody.reason === "too_large" ? "Request body is too large." : "Invalid request body." },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.value;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse(
        { error: "Invalid request data." },
        { status: 400 }
      );
    }

    if (body.authorizationToken !== undefined &&
        body.authorizationToken !== null &&
        (typeof body.authorizationToken !== "string" ||
          body.authorizationToken.length > MAX_DECISION_TOKEN_LENGTH)) {
      return jsonResponse({ error: "Invalid approval token." }, { status: 400 });
    }
    const authorizationToken = typeof body.authorizationToken === "string"
      ? body.authorizationToken.trim()
      : null;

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

    const providerSelection = resolveChatProvider({
      requestedProvider: body.provider,
      defaultProvider: env.DEFAULT_AI_PROVIDER || "gemini"
    });
    if (!providerSelection.ok) {
      const invalidRequest = providerSelection.reason === "invalid_request";
      const unsafeDefault = providerSelection.reason === "unsafe_server_default";
      return jsonResponse(
        {
          error: invalidRequest
            ? "Invalid AI provider."
            : unsafeDefault
              ? "GERSA AI provider configuration is unavailable. Please contact support."
              : "This AI provider is not enabled for GERSA members."
        },
        { status: invalidRequest ? 400 : unsafeDefault ? 503 : 403 }
      );
    }
    const provider = providerSelection.provider;

    let conversationHistory = [];
    if (body.conversationId !== undefined && body.conversationId !== null) {
      if (typeof body.conversationId !== "string" ||
          !CONVERSATION_ID_PATTERN.test(body.conversationId)) {
        return jsonResponse({ error: "Invalid conversation." }, { status: 400 });
      }
      if (body.messageId !== undefined &&
          (typeof body.messageId !== "string" || !CONVERSATION_ID_PATTERN.test(body.messageId))) {
        return jsonResponse({ error: "Invalid conversation message." }, { status: 400 });
      }
    if (body.conversationId && !serviceRoleKey) {
      return jsonResponse(
        { error: "Hindi available ang secure chat-history service. Pakisubukan muli mamaya." },
        { status: 503 }
      );
    }

      markStage("conversation_history");
      conversationHistory = await loadConversationHistory({
        supabaseUrl,
        anonKey,
        token,
        userId: authUser.id,
        conversationId: body.conversationId,
        currentMessage: message.trim(),
        currentMessageId: body.messageId || null
      });
      if (!conversationHistory) {
        return jsonResponse({ error: "Conversation not found." }, { status: 404 });
      }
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
      provider, env, token, supabaseUrl, anonKey, userId: authUser.id, spendGuard
    });
    const result = await brain.process({
      message: message.trim(),
      context: {
        ...(typeof body.sessionId === "string" ? { sessionId: body.sessionId.slice(0, 128) } : {}),
        ...(typeof body.projectId === "string" ? { projectId: body.projectId.slice(0, 128) } : {}),
        conversationHistory
      },
      authorization: authorizationToken
    });

    const responseBody = responseForOneBrain(result);
    if (body.conversationId) {
      markStage("assistant_history_persistence");
      const savedAssistantMessage = await persistAssistantMessage({
        supabaseUrl,
        serviceRoleKey,
        conversationId: body.conversationId,
        userId: authUser.id,
        content: responseBody.reply,
        provider: responseBody.provider
      });
      responseBody.assistantMessageId = savedAssistantMessage.id;
    }

    markStage("completed");
    return jsonResponse(responseBody);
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
    const headerRetryAfterSeconds = typeof retryAfterValue === "string"
      ? Number(retryAfterValue)
      : NaN;
    // Groq exposes upstream throttling as statusCode/retryAfterSeconds,
    // while image-generation errors use status/headers. Normalize both
    // without forwarding arbitrary upstream status codes or diagnostics.
    const retryAfterSeconds = Number.isInteger(err?.retryAfterSeconds)
      ? err.retryAfterSeconds
      : headerRetryAfterSeconds;
    const safeHeaders = Number.isInteger(retryAfterSeconds) &&
      retryAfterSeconds >= 1 && retryAfterSeconds <= 3600
        ? { "Retry-After": String(retryAfterSeconds) }
        : {};
    const spendGuardError = String(err?.code || "").startsWith("GERSA_PLATFORM_SPEND_");
    const httpStatus = err?.name === "ImageGenerationError" &&
      Number.isInteger(err.status) && [400, 429, 502, 503].includes(err.status)
        ? err.status
        : (err?.statusCode === 429 ? 429 : spendGuardError && err?.statusCode === 503 ? 503 : 502);

    return jsonResponse(
      {
        error: err?.name === "ImageGenerationError" || String(err?.code || "").startsWith("GERSA_PLATFORM_SPEND_")
          ? err.message
          : CHAT_PROCESSING_ERROR,
        referenceId: requestId
      },
      {
        status: httpStatus,
        headers: safeHeaders
      }
    );
  }
}
