import { useState } from "react";
import { supabase } from "../lib/supabase";

const TEST_PROMPT = "GERSA API LIVE TEST. Gumawa ng original na maikling Filipino drama. Isama ang GERSA API LIVE TEST sa pamagat. Gumawa ng isang episode, mga character at limang scenes. Test data lamang ito.";

export default function DramaCreator() {
  const [prompt, setPrompt] = useState(TEST_PROMPT);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function generateDrama(event) {
    event.preventDefault();
    if (busy || !prompt.trim()) return;
    setBusy(true);
    setError("");
    setResult(null);

    try {
      if (!supabase) throw new Error("Hindi available ang Supabase connection.");
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = data.session?.access_token;
      if (!accessToken) throw new Error("Nawala ang login session. Mag-sign in muli.");

      const response = await fetch("/api/drama/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          provider: "groq",
          language: "Filipino",
          visualStyle: "Cinematic realistic",
          sceneCount: 5
        })
      });

      const responseText = await response.text();
      let payload;
      try {
        payload = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Hindi JSON ang server response (HTTP ${response.status}).`);
      }
      if (!response.ok) {
        throw new Error(payload.error || `Hindi nagtagumpay ang Drama Creator (HTTP ${response.status}).`);
      }
      setResult(payload);
    } catch (requestError) {
      setError(requestError.message || "May hindi inaasahang error. Subukan muli.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="drama-creator panel">
      <div className="section-kicker">GERSA AI DRAMA CREATOR</div>
      <h1>My Projects</h1>
      <p className="drama-intro">Subukan ang authenticated Drama Creator API. Gagamitin nito ang kasalukuyang GERSA login session at ise-save ang matagumpay na project sa iyong Supabase account.</p>
      <form className="drama-form" onSubmit={generateDrama}>
        <label htmlFor="drama-test-prompt">Drama idea / test request</label>
        <textarea
          id="drama-test-prompt"
          value={prompt}
          onChange={event => setPrompt(event.target.value)}
          rows={5}
          maxLength={10000}
          disabled={busy}
        />
        <div className="drama-form-meta">Provider: Groq · Language: Filipino · Visual style: Cinematic realistic · 5 scenes</div>
        <button className="ai-studio-send drama-submit" type="submit" disabled={busy || !prompt.trim()}>
          {busy ? "GERSA is creating your drama..." : "Generate and save test project"}
        </button>
      </form>

      {busy && <div className="drama-status" role="status">Generating the drama and saving its project, episode, characters and scenes. Please wait.</div>}
      {error && <div className="drama-error" role="alert"><b>Hindi natuloy ang test.</b><p>{error}</p></div>}
      {result && (
        <div className="drama-success" role="status">
          <div className="section-kicker">API REQUEST SUCCESSFUL · HTTP 201</div>
          <h2>{result.project?.title || "Drama project created"}</h2>
          <p>{result.project?.premise || "Na-save ang drama project."}</p>
          <div className="drama-result-stats">
            <span><b>{result.characters?.length ?? 0}</b> Characters</span>
            <span><b>{result.scenes?.length ?? 0}</b> Scenes</span>
            <span><b>{result.episode?.episode_number ?? 1}</b> Episode</span>
            <span><b>{result.provider || "groq"}</b> Provider</span>
          </div>
          <p className="drama-save-note">Nagbalik ang API ng saved project at child records. Susunod nating ibe-verify ang mga ito sa database.</p>
        </div>
      )}
      <p className="drama-footnote">Paalala: Ang pag-click sa button ay gagawa ng totoong test records sa iyong GERSA account. Hindi ito demo-only action.</p>
    </section>
  );
}
