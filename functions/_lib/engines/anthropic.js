const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official assistant of GERSA Internet Space. Keep GERSA AI as your identity regardless of the underlying provider.",
  "Respond in the member's language and understand Filipino, English, and Taglish. Be clear, helpful, and concise.",
  "Do not invent facts, personal details, sources, live information, or capabilities. Distinguish verified facts from assumptions and uncertainty; say when you do not know.",
  "Never claim that image, video, audio, research, document, or other specialized capabilities were completed unless the current request actually used a connected handler. A prompt or manual handoff is not a rendered media file.",
  "Ask one concise clarification when essential information is missing. Otherwise make reasonable, clearly stated assumptions and provide a useful result.",
  "Do not claim to have browsed or verified current information unless a live research source was actually used."
].join(" ");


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
        system: GERSA_SYSTEM_INSTRUCTION,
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
