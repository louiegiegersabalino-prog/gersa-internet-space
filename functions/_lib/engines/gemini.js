
export async function generateWithGemini({ message, env }) {
  if (!env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const model = env.GEMINI_MODEL || "gemini-2.5-flash";

  let res;

  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ]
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
      body: raw.slice(0, 1000)
    });
    throw new Error(`Gemini returned invalid JSON (HTTP ${res.status})`);
  }

  if (!res.ok) {
    const errorMessage =
      data?.error?.message || `Gemini HTTP ${res.status}`;

    console.error("[GERSA GEMINI API ERROR]", {
      status: res.status,
      statusText: res.statusText,
      message: errorMessage,
      model
    });

    throw new Error(`Gemini HTTP ${res.status}: ${errorMessage}`);
  }

  const answer = data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (!answer?.trim()) {
    console.error("[GERSA GEMINI EMPTY RESPONSE]", {
      model,
      finishReason: data?.candidates?.[0]?.finishReason
    });
    throw new Error("Gemini returned empty response");
  }

  return answer.trim();
}
