const CLOUDFLARE_CONFIGURATION_HINT =
  "Configure SUPABASE_URL and SUPABASE_ANON_KEY in Cloudflare Pages > Settings > Variables and Secrets for both Production and Preview, or in .dev.vars for local development.";

export function getSupabaseConfig(env) {
  const supabaseUrl = typeof env?.SUPABASE_URL === "string"
    ? env.SUPABASE_URL.trim()
    : "";
  const anonKey = typeof env?.SUPABASE_ANON_KEY === "string"
    ? env.SUPABASE_ANON_KEY.trim()
    : "";

  if (!supabaseUrl || !anonKey) {
    return {
      error: `GERSA Supabase configuration is incomplete. ${CLOUDFLARE_CONFIGURATION_HINT}`
    };
  }

  try {
    const parsedUrl = new URL(supabaseUrl);
    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      !parsedUrl.hostname ||
      parsedUrl.username ||
      parsedUrl.password ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      throw new Error("Invalid Supabase URL");
    }
  } catch {
    return {
      error: `SUPABASE_URL must be a valid HTTP(S) URL without credentials, query parameters, or a fragment. ${CLOUDFLARE_CONFIGURATION_HINT}`
    };
  }

  return {
    supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
    anonKey
  };
}
