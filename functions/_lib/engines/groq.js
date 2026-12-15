const GERSA_SYSTEM_INSTRUCTION = [
  "You are GERSA AI, the official AI assistant of GERSA Internet Space.",
  "Your product identity is GERSA AI. Do not introduce yourself as Google AI, Gemini, Groq, or an assistant created by another provider.",
  "Be transparent when asked about your underlying technology: GERSA AI may use Groq as its current response engine for this reply. The provider/model is the execution engine, while GERSA AI is the assistant and product identity.",
  "GERSA One Brain orchestration is now active for structured request understanding and routing. Be transparent that Groq may remain the response engine for this reply. Never claim that image, video, audio, research, or other specialized capabilities are connected unless the runtime explicitly confirms that capability is available.",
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

const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const RETIRED_GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions";

function groqError(code, statusCode, retryAfterSeconds) {
  const error = new Error("Groq API request failed.");
  error.code = code;
  error.statusCode = statusCode;
  if (Number.isInteger(retryAfterSeconds) && retryAfterSeconds > 0) {
    error.retryAfterSeconds = retryAfterSeconds;
  }
  return error;
}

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

async function requestGroqCompletion(body, apiKey) {
  let response;
  try {
    response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });
  } catch {
    const error = new Error("Groq network request failed.");
    error.code = "GROQ_NETWORK_ERROR";
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const error = new Error("Groq returned an unreadable API response.");
    error.code = "GROQ_INVALID_API_RESPONSE";
    throw error;
  }

  if (!response.ok) {
    const providerCode =
      typeof data?.error?.code === "string" &&
      /^[A-Z0-9_]{1,32}$/i.test(data.error.code)
        ? data.error.code.toUpperCase()
        : `GROQ_HTTP_${response.status}`;
    throw groqError(providerCode, response.status, readRetryAfterSeconds(response));
  }

  return data;
}

export async function generateWithGroq({ message, env, jsonMode = false, conversationHistory = [] }) {
  if (!env.GROQ_API_KEY) {
    const error = new Error("Missing GROQ_API_KEY");
    error.code = "GROQ_API_KEY_MISSING";
    throw error;
  }

  // Groq retired llama-3.3-70b-versatile for Free and Developer tiers.
  // Automatically replace that legacy value if it remains in Cloudflare env.
  const configuredModel = (env.GROQ_MODEL || "").trim();
  const model =
    !configuredModel || configuredModel === RETIRED_GROQ_MODEL
      ? DEFAULT_GROQ_MODEL
      : configuredModel;

  const requestBody = {
    model,
    ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    // GPT-OSS exposes reasoning separately by default. Disable it for
    // JSON-mode tasks so the content field contains only the JSON result.
    ...(jsonMode && model.startsWith("openai/gpt-oss-")
      ? { include_reasoning: false }
      : {}),
    messages: [
      {
        role: "system",
        content: jsonMode
          ? `${GERSA_SYSTEM_INSTRUCTION}\nCURRENT DATE (UTC): ${new Date().toISOString().slice(0, 10)}. Use this date only as the current-date reference; do not infer live news or events without an active research source. Never state a different current date. API TASK OVERRIDE: You are generating a structured GERSA Drama Creator production package. Ignore conversational and free-form creative-writing behavior for this request. Return only the complete JSON object requested by the user. Do not add explanations, Markdown, or code fences. Every required project, episode, character, and scene field must be present.`
          : `${GERSA_SYSTEM_INSTRUCTION}\nCURRENT DATE (UTC): ${new Date().toISOString().slice(0, 10)}. Use this date only as the current-date reference; do not infer live news or events without an active research source. Never state a different current date.`
      },
      ...(jsonMode ? [] : (Array.isArray(conversationHistory) ? conversationHistory : [])
        .filter(item => ["user", "assistant"].includes(item?.role) && typeof item.content === "string")
        .slice(-12)
        .map(item => ({ role: item.role, content: item.content.slice(0, 6000) }))),
      {
        role: "user",
        content: message
      }
    ]
  };

  let data;
  try {
    data = await requestGroqCompletion(requestBody, env.GROQ_API_KEY);
  } catch (error) {
    // Groq can reject a JSON-mode completion with JSON_VALIDATE_FAILED.
    // Retry that specific failure once without response_format. The system
    // instruction still requires JSON, and Drama Creator's own parser and
    // normalizer remain the authority before any database write.
    if (!jsonMode || error?.code !== "JSON_VALIDATE_FAILED") {
      throw error;
    }

    const { response_format: _ignored, ...plainJsonRequestBody } = requestBody;
    data = await requestGroqCompletion(plainJsonRequestBody, env.GROQ_API_KEY);
  }

  const answer = data?.choices?.[0]?.message?.content;

  if (typeof answer !== "string" || !answer.trim()) {
    const error = new Error("Groq returned empty response.");
    error.code = "GROQ_EMPTY_RESPONSE";
    throw error;
  }

  return answer.trim();
}
