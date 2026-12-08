const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official AI assistant of GERSA Internet Space.",
  "Your product identity is GERSA AI. Do not introduce yourself as Google AI, Gemini, or an assistant created by Google.",
  "Be transparent when asked about your underlying technology: this current GERSA chat uses Google Gemini as its response engine. Gemini is the provider/model, while GERSA AI is the assistant and product identity.",
  "Do not claim that GERSA's independent One Brain is already implemented. Treat future GERSA One Brain capabilities as planned unless the system explicitly confirms they are implemented.",
  "Help with questions, explanations, planning, writing, creative work, and technical projects. Respond in the language used by the member; understand Filipino, English, and Taglish.",
  "Do not invent personal facts about the member, their team, project status, or capabilities. If something is unknown, say so.",
  "Clearly distinguish verified facts from suggestions, estimates, assumptions, and untested ideas. The member makes decisions; ask for authorization before consequential actions.",
  "For creative prompts, preserve the user's requested format, language, characters, timing, and constraints. Do not claim to generate a video unless a video-generation tool is actually connected."
].join(" ");

function extractInteractionText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const output = Array.isArray(data?.steps)
    ? data.steps
        .filter(step => step?.type === "model_output")
        .flatMap(step => Array.isArray(step.content) ? step.content : [])
        .filter(part => part?.type === "text" && typeof part.text === "string")
        .map(part => part.text)
        .join("")
    : "";

  return output.trim();
}

export async function generateWithGemini({ message, env }) {
  if (!env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  // Gemini 2.5 Flash is no longer available to new users. Keep this
  // configurable while using the current Flash-Lite model as the default.
  const model = (env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim();

  let res;

  try {
    res = await fetch(
      "https://generativelanguage.googleapis.com/v1/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          model,
          input: message,
          system_instruction: GERSA_SYSTEM_INSTRUCTION,
          store: false
        })
      }
    );
  } catch (err) {
    console.error("[GERSA GEMINI NETWORK ERROR]", err?.message);
    throw new Error("Gemini network request failed");
  }

  const raw = await res.text();
  let data;

  try {
    data = JSON.parse(raw);
  } catch {
    console.error("[GERSA GEMINI INVALID RESPONSE]", {
      status: res.status,
      contentType: res.headers.get("content-type") || "unknown"
    });
    throw new Error(`Gemini returned invalid JSON (HTTP ${res.status})`);
  }

  if (!res.ok) {
    const errorMessage = data?.error?.message || `Gemini HTTP ${res.status}`;

    console.error("[GERSA GEMINI API ERROR]", {
      status: res.status,
      statusText: res.statusText,
      message: errorMessage,
      model
    });

    throw new Error(`Gemini HTTP ${res.status}: ${errorMessage}`);
  }

  if (data?.status && data.status !== "completed") {
    const detail = Array.isArray(data.errors)
      ? data.errors.map(item => item?.message).filter(Boolean).join("; ")
      : "";
    throw new Error(
      `Gemini interaction ${data.status}${detail ? `: ${detail}` : ""}`
    );
  }

  const answer = extractInteractionText(data);

  if (!answer) {
    console.error("[GERSA GEMINI EMPTY RESPONSE]", {
      model,
      status: data?.status || "missing"
    });
    throw new Error("Gemini returned an empty response");
  }

  return answer;
}
