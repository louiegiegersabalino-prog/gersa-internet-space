import { getSupabaseConfig } from "./_lib/supabase-config.js";

function withApiSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
  headers.set("Cache-Control", "no-store, max-age=0");
  headers.set("Pragma", "no-cache");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function denied() {
  return new Response(null, {
    status: 404,
    headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" }
  });
}

function unavailable() {
  return Response.json(
    { error: "GERSA admin audit is temporarily unavailable." },
    { status: 503, headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" } }
  );
}

export async function onRequest(context) {
  let pathname = new URL(context.request.url).pathname;
  while (pathname.length > 1 && pathname.endsWith("/")) pathname = pathname.slice(0, -1);
  if (pathname !== "/api/self-audit") {
    return withApiSecurityHeaders(await context.next());
  }

  const config = getSupabaseConfig(context.env);
  if (config.errorCode) return withApiSecurityHeaders(unavailable());

  const authorization = context.request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) return withApiSecurityHeaders(denied());

  try {
    const response = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: { apikey: config.anonKey, Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return withApiSecurityHeaders(denied());

    const user = await response.json();
    // app_metadata is server-managed by Supabase; user_metadata is member-editable and is never trusted.
    if (user?.app_metadata?.role !== "admin") return withApiSecurityHeaders(denied());

    return withApiSecurityHeaders(await context.next());
  } catch {
    return withApiSecurityHeaders(unavailable());
  }
}
