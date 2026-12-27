/**
 * Normalize provider failures without retaining prompts, credentials, or raw
 * upstream response bodies. This classification is used only for routing.
 */
export function classifyProviderFailure(error) {
  const code = typeof error?.code === "string" ? error.code.toUpperCase() : "";
  const message = typeof error?.message === "string" ? error.message : "";
  const combined = code + " " + message;
  const statusMatch = combined.match(/(?:HTTP[_ ]?)([0-9]{3})\b/i);
  const status = Number.isInteger(error?.statusCode)
    ? error.statusCode
    : statusMatch ? Number(statusMatch[1]) : null;

  if (status === 401 || status === 403 ||
      /(?:INVALID|MISSING|UNAUTHORIZED|FORBIDDEN).*API.?KEY|API.?KEY.*(?:INVALID|MISSING)/i.test(combined)) {
    return "authentication";
  }
  if (/user location is not supported for the api use/i.test(message) ||
      /LOCATION_NOT_SUPPORTED|REGION_NOT_SUPPORTED/.test(code)) return "region_unavailable";
  if (status === 429 || /(?:HTTP|GROQ_HTTP_)429\b|RATE_LIMIT|TOO_MANY_REQUESTS/.test(combined)) return "rate_limited";
  if ((status !== null && status >= 500 && status <= 599) ||
      /(?:HTTP|GEMINI_HTTP_|GROQ_HTTP_)(?:50[0-9]|51[0-9]|52[0-9]|53[0-9]|54[0-9]|55[0-9]|56[0-9]|57[0-9]|58[0-9]|59[0-9])\b/.test(combined)) {
    return "upstream_unavailable";
  }
  if (status === 404 || /(?:HTTP|GEMINI_HTTP_)404\b|MODEL_NOT_FOUND|MODEL_UNAVAILABLE/i.test(combined)) return "model_unavailable";
  if (/NETWORK|TIMEOUT|FETCH_FAILED|CONNECTION_RESET/i.test(combined)) return "network_error";
  if (status !== null && status >= 400 && status < 500) return "request_rejected";
  return "unknown";
}

export function isSafeAutomaticFallbackFailure(error) {
  // A network timeout is ambiguous: the provider may have accepted and billed
  // the request even though GERSA did not receive a response. Keep it UNKNOWN
  // for fallback purposes to avoid duplicate work or charges.
  return ["rate_limited", "upstream_unavailable", "model_unavailable", "region_unavailable"]
    .includes(classifyProviderFailure(error));
}
