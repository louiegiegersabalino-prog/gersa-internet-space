export const SUPABASE_CONFIGURATION_ERROR =
  "Pansamantalang hindi available ang serbisyo. Subukan ulit mamaya.";

export function getSupabaseConfig(env) {
  const supabaseUrl = typeof env?.SUPABASE_URL === "string"
    ? env.SUPABASE_URL.trim()
    : "";
  const anonKey = typeof env?.SUPABASE_ANON_KEY === "string"
    ? env.SUPABASE_ANON_KEY.trim()
    : "";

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
    supabaseUrl: supabaseUrl.replace(/\\/+$/, ""),
    anonKey
  };
}
