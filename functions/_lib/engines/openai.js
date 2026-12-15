
export async function generateWithOpenAI({ message, env, conversationHistory = [] }) {
  if (!env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const model = env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch(
    "https://api.openai.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model,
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
      data.error?.message || `OpenAI HTTP ${res.status}`
    );
  }

  const answer = data?.choices?.[0]?.message?.content;

  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("OpenAI returned empty response");
  }

  return answer.trim();
}
