
export async function generateWithAnthropic({ message, env, conversationHistory = [] }) {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error("Missing ANTHROPIC_API_KEY");
  }

  const model = env.ANTHROPIC_MODEL || "claude-sonnet-5";

  const res = await fetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        messages: [
          ...(Array.isArray(conversationHistory) ? conversationHistory : [])
            .filter(item => ["user", "assistant"].includes(item?.role) && typeof item.content === "string")
            .slice(-12)
            .map(item => ({ role: item.role, content: item.content.slice(0, 6000) })),
          {
            role: "user",
            content: message
          }
        ]
      })
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.error?.message || `Anthropic HTTP ${res.status}`
    );
  }

  const answer = Array.isArray(data?.content)
    ? data.content
        .filter(block => block.type === "text")
        .map(block => block.text)
        .join("\n")
    : "";

  if (!answer.trim()) {
    throw new Error("Anthropic returned empty response");
  }

  return answer.trim();
}
