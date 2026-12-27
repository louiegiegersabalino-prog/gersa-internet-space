import { getSupabaseConfig } from "./api/_lib/supabase-config.js";

function buildReportOnlyPolicy(env) {
  const config = getSupabaseConfig(env);
  let supabaseOrigin = "";
  if (!config.errorCode) {
    try {
      const parsed = new URL(config.supabaseUrl);
      if (parsed.protocol === "https:") supabaseOrigin = parsed.origin;
    } catch {
      // An invalid/missing Supabase URL must not widen the policy.
    }
  }

  const connectSources = ["'self'", ...(supabaseOrigin ? [supabaseOrigin] : [])];
  const imageSources = [
    "'self'",
    "data:",
    "blob:",
    "https://images.unsplash.com",
    ...(supabaseOrigin ? [supabaseOrigin] : [])
  ];
  const mediaSources = [
    "'self'",
    "blob:",
    ...(supabaseOrigin ? [supabaseOrigin] : [])
  ];

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `connect-src ${connectSources.join(" ")}`,
    `img-src ${imageSources.join(" ")}`,
    `media-src ${mediaSources.join(" ")}`,
    "worker-src 'self' blob:"
  ].join("; ");
}

export async function onRequest(context) {
  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("Content-Security-Policy-Report-Only", buildReportOnlyPolicy(context.env));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export { buildReportOnlyPolicy };
