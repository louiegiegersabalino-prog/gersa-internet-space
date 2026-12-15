export const SUPABASE_CONFIGURATION_ERROR =
  "Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya.";

export function getSupabaseConfig(env) {
  // Pages Preview may expose only the same public Supabase values used by
  // the Vite frontend. The anon key is intentionally public; never fall back
  // to a service-role key or expose any secret in a response.
  const supabaseUrl = (
    typeof env?.SUPABASE_URL === "string" && env.SUPABASE_URL.trim()
      ? env.SUPABASE_URL
      : typeof env?.VITE_SUPABASE_URL === "string"
        ? env.VITE_SUPABASE_URL
        : ""
  ).trim();
  const anonKey = (
    typeof env?.SUPABASE_ANON_KEY === "string" && env.SUPABASE_ANON_KEY.trim()
      ? env.SUPABASE_ANON_KEY
      : typeof env?.VITE_SUPABASE_ANON_KEY === "string"
        ? env.VITE_SUPABASE_ANON_KEY
        : ""
  ).trim();

  if (!supabaseUrl || !anonKey) {
    return { errorCode: "SUPABASE_CONFIG_MISSING" };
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
    return { errorCode: "SUPABASE_URL_INVALID" };
  }

  return {
    supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
    anonKey
  };
}
