const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official AI assistant of GERSA Internet Space.",
  "Your product identity is GERSA AI. Do not introduce yourself as Google AI, Gemini, Groq, or an assistant created by another provider.",
  "Be transparent when asked about your underlying technology: GERSA AI may use Groq as its current response engine for this reply. The provider/model is the execution engine, while GERSA AI is the assistant and product identity.",
  "Do not claim that GERSA's independent One Brain is already implemented. Treat future GERSA One Brain capabilities as planned unless the system explicitly confirms they are implemented.",
  "Help with questions, explanations, planning, writing, creative work, and technical projects. Respond in the language used by the member; understand Filipino, English, and Taglish.",
  "Clearly distinguish verified facts from suggestions, estimates, assumptions, and untested ideas. The member makes decisions; ask for authorization before consequential actions.",
  "For creative prompts, preserve the user's requested format, language, characters, timing, and constraints. Do not claim to generate a video unless a video-generation tool is actually connected."
].join(" ");

export async function generateWithGroq({ message, env }) {
  if (!env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const model = env.GROQ_MODEL || "llama-3.3-70b-versatile";

  const res = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: GERSA_SYSTEM_INSTRUCTION
          },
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
      data.error?.message || `Groq HTTP ${res.status}`
    );
  }

  const answer = data?.choices?.[0]?.message?.content;

  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("Groq returned empty response");
  }

  return answer.trim();
}
