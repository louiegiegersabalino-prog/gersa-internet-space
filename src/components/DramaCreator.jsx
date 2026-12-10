import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const TEST_PROMPT = "GERSA API LIVE TEST. Gumawa ng original na maikling Filipino drama. Isama ang GERSA API LIVE TEST sa pamagat. Gumawa ng isang episode, mga character at limang scenes. Test data lamang ito.";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export default function DramaCreator() {
  const [prompt, setPrompt] = useState(TEST_PROMPT);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [projectsBusy, setProjectsBusy] = useState(true);
  const [projectsError, setProjectsError] = useState("");

  const loadProjects = useCallback(async () => {
    if (!supabase) {
      setProjectsError("Hindi available ang Supabase connection.");
      setProjectsBusy(false);
      return;
    }

    setProjectsBusy(true);
    setProjectsError("");
    try {
      // Supabase Row Level Security limits this query to projects the member may access.
      const { data, error: queryError } = await supabase
        .from("drama_projects")
        .select("id, title, premise, genre, language, visual_style, status, created_at")
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;
      setProjects(Array.isArray(data) ? data : []);
    } catch (queryError) {
      setProjectsError(queryError.message || "Hindi ma-load ang saved projects.");
    } finally {
      setProjectsBusy(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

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
      await loadProjects();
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
      <p className="drama-intro">Gumawa ng drama project at awtomatikong i-save ito sa iyong GERSA account. Makikita sa ibaba ang mga project na naka-save sa account na ito.</p>
      <form className="drama-form" onSubmit={generateDrama}>
        <label htmlFor="drama-test-prompt">Drama idea / request</label>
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
          {busy ? "GERSA is creating your drama..." : "Generate and save project"}
        </button>
      </form>

      {busy && <div className="drama-status" role="status">Generating the drama and saving its project, episode, characters and scenes. Please wait.</div>}
      {error && <div className="drama-error" role="alert"><b>Hindi natuloy ang generation.</b><p>{error}</p></div>}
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
          <p className="drama-save-note">Na-save ang project. Na-refresh na rin ang iyong saved-project list.</p>
        </div>
      )}

      <section className="saved-projects" aria-labelledby="saved-projects-heading">
        <div className="saved-projects-heading">
          <div>
            <div className="section-kicker">YOUR WORKSPACE</div>
            <h2 id="saved-projects-heading">Saved Projects</h2>
            <p className="drama-intro">Mga project na nababasa ng kasalukuyang naka-sign-in na account.</p>
          </div>
          <button type="button" className="saved-projects-refresh" onClick={loadProjects} disabled={projectsBusy}>
            {projectsBusy ? "Loading..." : "Refresh list"}
          </button>
        </div>

        {projectsBusy && <p className="drama-status" role="status">Loading your saved projects...</p>}
        {projectsError && (
          <div className="drama-error" role="alert">
            <b>Hindi ma-load ang projects.</b>
            <p>{projectsError}</p>
            <p>Siguraduhing deployed ang latest GERSA update at tama ang access policy ng database table.</p>
          </div>
        )}
        {!projectsBusy && !projectsError && projects.length === 0 && (
          <div className="saved-projects-empty">
            <h3>Wala pang saved projects</h3>
            <p>Kapag gumawa ka ng project gamit ang form sa itaas, lalabas ito rito.</p>
          </div>
        )}
        {!projectsBusy && !projectsError && projects.length > 0 && (
          <div className="saved-project-list">
            {projects.map(project => (
              <article className="saved-project-card" key={project.id}>
                <div className="saved-project-card-top">
                  <span className="saved-project-status">{project.status || "saved"}</span>
                  <time dateTime={project.created_at || undefined}>{formatDate(project.created_at)}</time>
                </div>
                <h3>{project.title || "Untitled project"}</h3>
                {project.premise && <p>{project.premise}</p>}
                <div className="saved-project-meta">
                  {project.genre && <span>{project.genre}</span>}
                  {project.language && <span>{project.language}</span>}
                  {project.visual_style && <span>{project.visual_style}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="drama-footnote">Ang listahang ito ay direktang nagbabasa mula sa Supabase gamit ang kasalukuyang login session. Ang database Row Level Security ang dapat magtakda kung aling projects ang puwedeng makita ng member.</p>
    </section>
  );
}
