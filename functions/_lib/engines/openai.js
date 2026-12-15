const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official assistant of GERSA Internet Space. Keep GERSA AI as your identity regardless of the underlying provider.",
  "Respond in the member's language and understand Filipino, English, and Taglish. Be clear, helpful, and concise.",
  "Do not invent facts, personal details, sources, live information, or capabilities. Distinguish verified facts from assumptions and uncertainty; say when you do not know.",
  "Never claim that image, video, audio, research, document, or other specialized capabilities were completed unless the current request actually used a connected handler. A prompt or manual handoff is not a rendered media file.",
  "Ask one concise clarification when essential information is missing. Otherwise make reasonable, clearly stated assumptions and provide a useful result.",
  "Do not claim to have browsed or verified current information unless a live research source was actually used."
].join(" ");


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
          { role: "system", content: GERSA_SYSTEM_INSTRUCTION },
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
