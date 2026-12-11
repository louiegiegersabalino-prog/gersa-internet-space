export async function enforceUsageLimit({ supabaseUrl, token, anonKey, action }) {
  let response;
  try {
    response = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_ai_usage_limit`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_action: action })
    });
  } catch {
    console.error("[GERSA AI QUOTA ERROR]", { code: "AI_USAGE_LIMIT_UNAVAILABLE" });
    return Response.json(
      { error: "GERSA AI is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }

  if (!response.ok) {
    console.error("[GERSA AI QUOTA ERROR]", {
      code: "AI_USAGE_LIMIT_UNAVAILABLE",
      httpStatus: response.status
    });
    return Response.json(
      { error: "GERSA AI is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    console.error("[GERSA AI QUOTA ERROR]", { code: "AI_USAGE_LIMIT_INVALID_RESPONSE" });
    return Response.json(
      { error: "GERSA AI is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }

  const limit = Array.isArray(result) ? result[0] : null;
  if (
    !limit ||
    typeof limit.allowed !== "boolean" ||
    !Number.isInteger(limit.retry_after_seconds)
  ) {
    console.error("[GERSA AI QUOTA ERROR]", { code: "AI_USAGE_LIMIT_INVALID_RESPONSE" });
    return Response.json(
      { error: "GERSA AI is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }

  if (!limit.allowed) {
    const retryAfter = Math.max(1, limit.retry_after_seconds);
    return Response.json(
      { error: "Hourly GERSA AI usage limit reached. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  return null;
}
