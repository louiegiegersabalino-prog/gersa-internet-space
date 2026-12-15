import { getSupabaseConfig } from "./_lib/supabase-config.js";

const PROVIDERS = [
  ["Gemini", "GEMINI_API_KEY"],
  ["Groq", "GROQ_API_KEY"],
  ["OpenAI", "OPENAI_API_KEY"],
  ["Anthropic", "ANTHROPIC_API_KEY"]
];

export async function onRequestGet({ request, env }) {
  try {
    const config = getSupabaseConfig(env);
    if (config.error) {
      return Response.json(
        { error: "GERSA runtime configuration is incomplete. Please contact the administrator." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    const authorization = request.headers.get("Authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";
    if (!token) {
      return Response.json({ error: "Please sign in to run Self-Audit." }, {
        status: 401,
        headers: { "Cache-Control": "no-store" }
      });
    }

    const authResponse = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`
      }
    });
    if (!authResponse.ok) {
      return Response.json({ error: "Your session is invalid. Please sign in again." }, {
        status: 401,
        headers: { "Cache-Control": "no-store" }
      });
    }

    const configuredProviders = PROVIDERS
      .filter(([, key]) => typeof env[key] === "string" && env[key].trim())
      .map(([name]) => name);
    const hasWorkersAI = Boolean(env.AI && typeof env.AI.run === "function");
    const checks = [
      {
        id: "authenticated-session",
        title: "Member authentication",
        status: "pass",
        detail: "The current session was successfully verified by Supabase Auth."
      },
      {
        id: "supabase-runtime",
        title: "Backend Supabase configuration",
        status: "pass",
        detail: "The server has a valid Supabase URL and public API key. Secret values are never returned."
      },
      {
        id: "ai-providers",
        title: "AI provider configuration",
        status: configuredProviders.length ? "pass" : "warning",
        detail: configuredProviders.length
          ? `Configured provider keys detected: ${configuredProviders.join(", ")}. Key values were not read into the report.`
          : "No supported text AI provider key was detected in the runtime environment."
      },
      {
        id: "workers-ai",
        title: "Workers AI binding",
        status: hasWorkersAI ? "pass" : "warning",
        detail: hasWorkersAI
          ? "The Cloudflare Workers AI binding is available to the server."
          : "The Workers AI binding is not available. Image generation may be unavailable."
      },
      {
        id: "source-code",
        title: "Repository source-code scan",
        status: "not_checked",
        detail: "Not included in this runtime-only audit. No GitHub repository access was attempted."
      },
      {
        id: "database-security",
        title: "Database and RLS verification",
        status: "not_checked",
        detail: "No private database records or policies were queried or changed."
      },
      {
        id: "paid-generation",
        title: "Live AI generation test",
        status: "not_checked",
        detail: "Skipped to avoid provider charges and usage-credit consumption."
      }
    ];

    const overallStatus = checks.some(check => check.status === "warning")
      ? "attention"
      : "healthy";

    return Response.json({
      product: "GERSA Self-Audit",
      version: 1,
      mode: "read-only-runtime",
      generated_at: new Date().toISOString(),
      overall_status: overallStatus,
      checks
    }, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Pragma": "no-cache"
      }
    });
  } catch (error) {
    console.error("[GERSA SELF-AUDIT ERROR]", {
      name: error?.name || "Error",
      message: error?.message || "Unknown error"
    });
    return Response.json(
      { error: "GERSA Self-Audit is temporarily unavailable. Please try again." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
