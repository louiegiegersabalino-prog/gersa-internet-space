export async function persistAssistantMessage({
  supabaseUrl,
  serviceRoleKey,
  conversationId,
  userId,
  content,
  provider
}) {
  if (!serviceRoleKey || typeof serviceRoleKey !== "string") {
    throw Object.assign(new Error("Trusted chat persistence is not configured."), { code: "CHAT_PERSISTENCE_NOT_CONFIGURED" });
  }
  if (
    typeof conversationId !== "string" ||
    typeof userId !== "string" ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    throw new TypeError("Assistant message persistence input is invalid.");
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/ai_messages?select=id`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({
      conversation_id: conversationId,
      user_id: userId,
      role: "assistant",
      content,
      provider: typeof provider === "string" ? provider.slice(0, 80) : null
    })
  });

  if (!response.ok) {
    throw Object.assign(new Error("Trusted assistant history could not be saved."), { code: "ASSISTANT_HISTORY_SAVE_FAILED" });
  }

  const rows = await response.json();
  const id = Array.isArray(rows) && typeof rows[0]?.id === "string"
    ? rows[0].id
    : null;
  if (!id) throw Object.assign(new Error("Trusted assistant history returned no message ID."), { code: "ASSISTANT_HISTORY_ID_MISSING" });

  // Conversation ordering is helpful but secondary to the authoritative
  // message insert. Keep a timestamp failure from discarding a saved reply.
  try {
    const update = await fetch(
      `${supabaseUrl}/rest/v1/ai_conversations?id=eq.${encodeURIComponent(conversationId)}&user_id=eq.${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ updated_at: new Date().toISOString() })
      }
    );
    if (!update.ok) {
      console.warn("[GERSA CHAT HISTORY]", {
        code: "CONVERSATION_TIMESTAMP_UPDATE_FAILED"
      });
    }
  } catch {
    console.warn("[GERSA CHAT HISTORY]", {
      code: "CONVERSATION_TIMESTAMP_UPDATE_FAILED"
    });
  }

  return { id };
}
