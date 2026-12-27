import { getSupabaseConfig, SUPABASE_CONFIGURATION_ERROR } from "../_lib/supabase-config.js";
import { readJsonBody } from "../_lib/request-body.js";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SAFE_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

function isOwnedImagePath(path, userId) {
  if (typeof path !== "string" || path.length > 1024) return false;
  const segments = path.split("/");
  return segments.length === 3 &&
    segments[0] === userId &&
    segments[1] === "Images" &&
    segments.every(segment => SAFE_SEGMENT.test(segment)) &&
    !segments.some(segment => segment === "." || segment === "..");
}

export async function onRequestPost({ request, env }) {
  const config = getSupabaseConfig(env);
  const serviceRoleKey = typeof env?.SUPABASE_SERVICE_ROLE_KEY === "string"
    ? env.SUPABASE_SERVICE_ROLE_KEY.trim()
    : "";
  if (config.errorCode || !serviceRoleKey) {
    return Response.json({ error: SUPABASE_CONFIGURATION_ERROR }, { status: 503 });
  }

  const { supabaseUrl, anonKey } = config;
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return Response.json({ error: "Please sign in to update the chat attachment." }, { status: 401 });
  }

  const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` }
  });
  if (!authResponse.ok) {
    return Response.json({ error: "Your session is invalid. Please sign in again." }, { status: 401 });
  }
  const user = await authResponse.json();
  if (typeof user?.id !== "string" || !UUID_PATTERN.test(user.id)) {
    return Response.json({ error: "Your session is invalid. Please sign in again." }, { status: 401 });
  }

  const parsedBody = await readJsonBody(request, 8 * 1024);
  if (!parsedBody.ok) {
    return Response.json(
      { error: parsedBody.reason === "too_large" ? "Request body is too large." : "Invalid request body." },
      { status: parsedBody.status }
    );
  }
  const body = parsedBody.value;

  if (
    !body || typeof body !== "object" || Array.isArray(body) ||
    !UUID_PATTERN.test(body.conversationId || "") ||
    !UUID_PATTERN.test(body.messageId || "") ||
    !isOwnedImagePath(body.path, user.id) ||
    body.mimeType !== "image/png" ||
    (body.model !== undefined && (typeof body.model !== "string" || body.model.length > 120))
  ) {
    return Response.json({ error: "Invalid chat attachment." }, { status: 400 });
  }

  const updateUrl = new URL(`${supabaseUrl}/rest/v1/ai_messages`);
  updateUrl.searchParams.set("id", `eq.${body.messageId}`);
  updateUrl.searchParams.set("conversation_id", `eq.${body.conversationId}`);
  updateUrl.searchParams.set("user_id", `eq.${user.id}`);
  updateUrl.searchParams.set("role", "eq.assistant");
  updateUrl.searchParams.set("select", "id");

  const updateResponse = await fetch(updateUrl.toString(), {
    method: "PATCH",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({
      attachment_path: body.path,
      attachment_mime_type: body.mimeType,
      model: body.model || null
    })
  });

  if (!updateResponse.ok) {
    console.error("[GERSA CHAT ATTACHMENT]", { code: "ATTACHMENT_UPDATE_FAILED" });
    return Response.json({ error: "The image was saved, but its chat preview could not be attached." }, { status: 502 });
  }

  const rows = await updateResponse.json();
  if (!Array.isArray(rows) || rows.length !== 1 || rows[0]?.id !== body.messageId) {
    return Response.json({ error: "The assistant message was not found in this conversation." }, { status: 404 });
  }

  return Response.json({ attached: true });
}
