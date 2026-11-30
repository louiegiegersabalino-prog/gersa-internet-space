

export async function onRequestPost({ request, env }) {
  try {
    if (
      !env.GEMINI_API_KEY ||
      !env.SUPABASE_URL ||
      !env.SUPABASE_ANON_KEY
    ) {
      return Response.json(
        { error: "GERSA AI configuration is incomplete." },
        { status: 503 }
      );
    }

    const authHeader = request.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return Response.json(
        { error: "Please sign in to use GERSA AI." },
        { status: 401 }
      );
    }

    const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

    const authResponse = await fetch(
      `${supabaseUrl}/auth/v1/user`,
      {
        method: "GET",
        headers: {
          apikey: env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!authResponse.ok) {
      return Response.json(
        { error: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const message = body?.message;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 10000
    ) {
      return Response.json(
        { error: "Please enter a valid message." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          model: "gemini-3.8-flash",
          input: message.trim()
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errorCode = data?.error?.status || "UNKNOWN";

      return Response.json(
        {
          error: `Gemini API error: HTTP ${response.status} (${errorCode}).`
        },
        { status: 502 }
      );
    }

    const answer = (data.steps || [])
      .filter(step => step.type === "model_output")
      .flatMap(step => step.content || [])
      .filter(item => item.type === "text")
      .map(item => item.text || "")
      .join("")
      .trim();

    if (!answer) {
      return Response.json(
        { error: "Gemini returned no text response." },
        { status: 502 }
      );
    }

    return Response.json({ reply: answer });

  } catch {
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
