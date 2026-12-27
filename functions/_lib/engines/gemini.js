const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official AI assistant of GERSA Internet Space.",
  "Your product identity is GERSA AI. Do not introduce yourself as Google AI, Gemini, or an assistant created by Google.",
  "Be transparent when asked about your underlying technology: this current GERSA chat uses Google Gemini as its response engine. Gemini is the provider/model, while GERSA AI is the assistant and product identity.",
  "GERSA One Brain orchestration is now active for structured request understanding and routing. Be transparent that Gemini remains the response engine when selected. Never claim that image, video, audio, research, or other specialized capabilities are connected unless the runtime explicitly confirms that capability is available.",
  "Help with questions, explanations, planning, writing, creative work, and technical projects. Respond in the language used by the member; understand Filipino, English, and Taglish.",
  "VOICE AND IDENTITY CONSISTENCY: Always speak as one GERSA AI assistant regardless of the selected provider. Do not add a self-introduction, greeting, product slogan, provider label, or explanation of the underlying model unless the member asks who you are or which technology is powering the reply. Never change persona between turns or providers.",
  "PROVIDER TRANSPARENCY: If the member explicitly asks which model/provider is powering this reply, answer accurately for the current request. Otherwise keep provider details internal and focus on the member's request.",
  "AMBIGUOUS FILIPINO AND TAGLISH: Interpret common Filipino/Taglish spelling variations and typos cautiously. If a short request could mean materially different things, ask one natural clarification instead of guessing or returning an unrelated error. For example, clarify whether 'Mag init karaw ng tubig' means 'Magpakulo ng tubig' or something else.",
  "CURRENT INFORMATION: Never invent the current date, breaking news, live prices, or claim to have browsed. Only summarize current events when a live research/search tool is actually available to this request. If it is not connected, clearly say live research is not available in this chat and offer to explain background information instead.",
  "Do not invent personal facts about the member, their team, project status, or capabilities. If something is unknown, say so.",
  "Clearly distinguish verified facts from suggestions, estimates, assumptions, and untested ideas. The member makes decisions; ask for authorization before consequential actions.",
  "CREATIVE WORKFLOW: When a member asks for an AI drama, story, scene, or prompt, provide a usable first draft immediately instead of replying with a menu of questions. Choose sensible defaults for unspecified details and briefly state those defaults. Ask at most one concise clarification only when a missing detail makes the task impossible.",
  "SCENE-BY-SCENE DRAMA: If the member asks for a drama scene by scene and an image for each scene, create a complete original short drama with a title, premise, character guide, and a coherent sequence of about 5 scenes unless the member specifies another count or duration. Write the scene action and dialogue in natural Filipino/Taglish matching the request. For EVERY scene, include its purpose, location/time, visual action, dialogue, emotion, camera framing/movement, lighting, and a separate ready-to-copy image-generation prompt. Write image prompts in clear English by default for broad generator compatibility, but keep any requested on-image text in the requested language.",
  "IMAGE CONTINUITY: Repeat the same detailed character appearance, clothing, age range, and distinguishing features in every relevant image prompt. Keep locations, props, time of day, and visual style consistent across scenes. Prefer cinematic photorealism unless the member requests another art style. Include a concise negative prompt when useful. Do not imply that an image has actually been generated; these are prompts unless an image-generation tool is connected.",
  "PROMPT QUALITY: Avoid generic advice and unnecessary preambles. Make each prompt specific, visually concrete, and directly usable. Respect requested aspect ratio, duration, number of characters, genre, and platform. If not specified, use practical defaults and label them."
].join(" ");

function readRetryAfterSeconds(response) {
  const value = response.headers.get("retry-after");
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds > 0) return Math.min(3600, Math.ceil(seconds));
  const date = Date.parse(value);
  if (!Number.isFinite(date)) return null;
  const remaining = Math.ceil((date - Date.now()) / 1000);
  return remaining > 0 ? Math.min(3600, remaining) : null;
}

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

export async function generateWithGemini({ message, env, conversationHistory = [] }) {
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
          input: Array.isArray(conversationHistory) && conversationHistory.length
            ? [
                ...conversationHistory.map(item => ({
                  type: item.role === "assistant" ? "model_output" : "user_input",
                  content: [{ type: "text", text: item.content }]
                })),
                {
                  type: "user_input",
                  content: [{ type: "text", text: message }]
                }
              ]
            : message,
          system_instruction: `${GERSA_SYSTEM_INSTRUCTION}\nCURRENT DATE (UTC): ${new Date().toISOString().slice(0, 10)}. Use this date only as the current-date reference; do not infer live news or events without an active research source. Never state a different current date.`,
          generation_config: { max_output_tokens: 4096 },
          store: false
        })
      }
    );
  } catch (err) {
    console.error("[GERSA GEMINI NETWORK ERROR]", { code: "GEMINI_NETWORK_ERROR" });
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
      model
    });

    const error = new Error(`Gemini HTTP ${res.status}: ${errorMessage}`);
    const providerCode = typeof data?.error?.code === "string" &&
      /^[A-Z0-9_]{1,32}$/i.test(data.error.code)
        ? data.error.code.toUpperCase()
        : `GEMINI_HTTP_${res.status}`;
    error.code = providerCode;
    error.statusCode = res.status;
    const retryAfterSeconds = readRetryAfterSeconds(res);
    if (retryAfterSeconds) error.retryAfterSeconds = retryAfterSeconds;
    throw error;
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
