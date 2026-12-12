import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import DramaProjectEditor from "./DramaProjectEditor";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-PH", {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
  }).format(date);
}

export default function DramaCreator() {
  const [prompt, setPrompt] = useState("");
  const [productionMode, setProductionMode] = useState("all");
  const [durationPreset, setDurationPreset] = useState("short");
  const [sceneCount, setSceneCount] = useState("auto");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [projectsBusy, setProjectsBusy] = useState(true);
  const [projectsError, setProjectsError] = useState("");
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteNotice, setDeleteNotice] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetails, setProjectDetails] = useState(null);
  const [detailsBusy, setDetailsBusy] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const loadProjects = useCallback(async () => {
    if (!supabase) {
      setProjectsError("Hindi available ang Supabase connection.");
      setProjectsBusy(false);
      return;
    }
    setProjectsBusy(true);
    setProjectsError("");
    try {
      const { data, error: queryError } = await supabase
        .from("drama_projects")
        .select("id, title, premise, genre, language, visual_style, status, metadata, created_at")
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      setProjects(Array.isArray(data) ? data : []);
    } catch (queryError) {
      setProjectsError(queryError.message || "Hindi ma-load ang saved projects.");
    } finally {
      setProjectsBusy(false);
    }
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  async function deleteProject(project) {
    if (!supabase || deleteBusy || !project?.id) return;
    const confirmed = window.confirm(
      "Delete \"" + (project.title || "Untitled project") + "\"? This will permanently delete the project, its episodes, characters, scenes, and scene versions. This action cannot be undone."
    );
    if (!confirmed) return;

    setProjectToDelete(project.id);
    setDeleteBusy(true);
    setDeleteError("");
    setDeleteNotice("");
    try {
      // RLS limits deletion to the signed-in owner; FK cascades remove dependent records.
      const { data, error: deleteQueryError } = await supabase
        .from("drama_projects")
        .delete()
        .eq("id", project.id)
        .select("id")
        .maybeSingle();
      if (deleteQueryError) throw deleteQueryError;
      if (!data) throw new Error("Hindi na-delete ang project. Maaaring wala kang access o hindi na ito available.");

      setProjects(current => current.filter(item => item.id !== project.id));
      setDeleteNotice("\"" + (project.title || "Untitled project") + "\" was deleted successfully.");
    } catch (deleteRequestError) {
      setDeleteError(deleteRequestError.message || "Hindi na-delete ang project. Subukan muli.");
    } finally {
      setDeleteBusy(false);
      setProjectToDelete(null);
    }
  }

  async function openProject(project) {
    if (!supabase || detailsBusy) return;
    setSelectedProject(project);
    setProjectDetails(null);
    setDetailsError("");
    setDetailsBusy(true);
    try {
      // Each query is scoped to the selected project; Supabase RLS remains authoritative.
      const [episodesResult, charactersResult, scenesResult] = await Promise.all([
        supabase.from("drama_episodes")
          .select("id, episode_number, title, synopsis, status, order_index, created_at")
          .eq("project_id", project.id)
          .order("order_index", { ascending: true }),
        supabase.from("drama_characters")
          .select("id, character_key, name, age_range, personality, visual_description, reference_image_path, metadata")
          .eq("project_id", project.id)
          .order("created_at", { ascending: true }),
        supabase.from("drama_scenes")
          .select("id, episode_id, scene_number, title, purpose, location, time_of_day, duration_seconds, action, dialogue, positive_prompt, negative_prompt, generation_status, version, metadata")
          .eq("project_id", project.id)
          .order("scene_number", { ascending: true })
      ]);
      if (episodesResult.error) throw episodesResult.error;
      if (charactersResult.error) throw charactersResult.error;
      if (scenesResult.error) throw scenesResult.error;

      const sceneIds = (scenesResult.data || []).map(scene => scene.id);
      let sceneVersions = [];
      if (sceneIds.length > 0) {
        const versionsResult = await supabase
          .from("drama_scene_versions")
          .select("id, scene_id, version_number, script_snapshot, prompt_snapshot, change_summary, created_at")
          .in("scene_id", sceneIds)
          .order("version_number", { ascending: false });
        if (versionsResult.error) throw versionsResult.error;
        sceneVersions = versionsResult.data || [];
      }

      setProjectDetails({
        episodes: episodesResult.data || [],
        characters: charactersResult.data || [],
        scenes: scenesResult.data || [],
        sceneVersions
      });
    } catch (queryError) {
      setDetailsError(queryError.message || "Hindi ma-load ang project details.");
    } finally {
      setDetailsBusy(false);
    }
  }

  function closeProject() {
    setSelectedProject(null);
    setProjectDetails(null);
    setDetailsError("");
  }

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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          prompt: prompt.trim(), provider: "groq", language: "Filipino",
          visualStyle: productionMode === "all" ? "Adaptable across cinematic realistic, animated/3D/anime, and image-based styles" : productionMode,
          productionMode,
          durationPreset,
          sceneCount: sceneCount === "auto" ? undefined : Number(sceneCount)
        })
      });
      const responseText = await response.text();
      let payload;
      try { payload = responseText ? JSON.parse(responseText) : {}; }
      catch { throw new Error(`Hindi JSON ang server response (HTTP ${response.status}).`); }
      if (!response.ok) {
        const diagnosticCode = typeof payload.diagnostic?.code === "string"
          ? payload.diagnostic.code
          : "";
        const diagnosticStage = typeof payload.diagnostic?.stage === "string"
          ? payload.diagnostic.stage
          : "";
        const diagnosticDetail = typeof payload.diagnostic?.detailCode === "string"
          ? payload.diagnostic.detailCode
          : "";
        const retryAfterSeconds = Number.isInteger(payload.diagnostic?.retryAfterSeconds)
          ? payload.diagnostic.retryAfterSeconds
          : null;
        const diagnosticText = diagnosticCode
          ? `\nDiagnostic: ${diagnosticCode}${diagnosticStage ? ` (${diagnosticStage})` : ""}${diagnosticDetail ? ` · ${diagnosticDetail}` : ""}`
          : "";
        const userMessage = diagnosticCode === "DRAMA_PROVIDER_RATE_LIMITED"
          ? `Pansamantalang naabot ng AI provider ang request limit. ${retryAfterSeconds ? `Maghintay ng humigit-kumulang ${retryAfterSeconds} segundo bago subukan muli. ` : "Maghintay muna bago subukan muli. "}Hindi na-save ang drama project.`
          : payload.error || `Hindi nagtagumpay ang Drama Creator (HTTP ${response.status}).`;
        throw new Error(`${userMessage}${diagnosticText}`);
      }
      setResult(payload);
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message || "May hindi inaasahang error. Subukan muli.");
    } finally {
      setBusy(false);
    }
  }

  if (selectedProject) {
    const details = projectDetails || { episodes: [], characters: [], scenes: [], sceneVersions: [] };
    return (
      <section className="drama-creator panel drama-project-details">
        <button type="button" className="saved-projects-refresh drama-back-button" onClick={closeProject}>← Back to Video Generator</button>
        <div className="section-kicker">GERSA DRAMA WORKSPACE</div>
        <h1>{selectedProject.title || "Untitled project"}</h1>
        <p className="drama-intro">{selectedProject.premise || "No project description available."}</p>
        <div className="saved-project-meta drama-detail-meta">
          <span>{selectedProject.status || "draft"}</span>
          {selectedProject.genre && <span>{selectedProject.genre}</span>}
          {selectedProject.language && <span>{selectedProject.language}</span>}
          {selectedProject.visual_style && <span>{selectedProject.visual_style}</span>}
          {selectedProject.metadata?.production_profile?.durationLabel && <span>{selectedProject.metadata.production_profile.durationLabel}</span>}
          {selectedProject.metadata?.production_profile?.productionMode && <span>{selectedProject.metadata.production_profile.productionMode} production</span>}
          {Number.isInteger(selectedProject.metadata?.scene_runtime?.planned_total_seconds) && <span>Planned runtime: {Math.floor(selectedProject.metadata.scene_runtime.planned_total_seconds / 60)}m {selectedProject.metadata.scene_runtime.planned_total_seconds % 60}s</span>}
          <span>Created {formatDate(selectedProject.created_at)}</span>
        </div>
        {detailsBusy && <p className="drama-status" role="status">Loading episodes, characters, and scenes...</p>}
        {detailsError && <div className="drama-error" role="alert"><b>Hindi ma-load ang project details.</b><p>{detailsError}</p><button type="button" className="saved-projects-refresh" onClick={() => openProject(selectedProject)} disabled={detailsBusy}>Try again</button></div>}
        {!detailsBusy && !detailsError && projectDetails && (
          <>
            <div className="drama-detail-counts">
              <span><b>{details.episodes.length}</b> Episodes</span>
              <span><b>{details.characters.length}</b> Characters</span>
              <span><b>{details.scenes.length}</b> Scenes</span>
            </div>            <DramaProjectEditor
              project={selectedProject}
              details={details}
              onSaved={async updatedProject => {
                const nextProject = updatedProject
                  ? { ...selectedProject, ...updatedProject }
                  : selectedProject;
                if (updatedProject) setSelectedProject(nextProject);
                await openProject(nextProject);
                await loadProjects();
              }}
            />
            <section className="drama-detail-section">
              <h2>Episodes</h2>
              {details.episodes.length === 0 ? <p className="drama-empty-note">Wala pang episodes sa project na ito.</p> : details.episodes.map(episode => (
                <article className="drama-detail-card" key={episode.id}>
                  <div className="saved-project-card-top"><span className="saved-project-status">{episode.status || "draft"}</span><span className="drama-detail-muted">Episode {episode.episode_number}</span></div>
                  <h3>{episode.title || `Episode ${episode.episode_number}`}</h3>
                  {episode.synopsis && <p>{episode.synopsis}</p>}
                </article>
              ))}
            </section>
            <section className="drama-detail-section">
              <h2>Characters</h2>
              {details.characters.length === 0 ? <p className="drama-empty-note">Wala pang characters sa project na ito.</p> : details.characters.map(character => (
                <article className="drama-detail-card" key={character.id}>
                  <h3>{character.name}</h3>
                  {character.age_range && <p><b>Age:</b> {character.age_range}</p>}
                  {character.personality && <p><b>Personality:</b> {character.personality}</p>}
                  {character.visual_description && <p><b>Visual description:</b> {character.visual_description}</p>}
                  {character.metadata?.identity_profile && <div className="drama-dialogue">
                    <b>Canonical identity profile</b>
                    {character.metadata.identity_profile.face_and_features && <p><b>Face:</b> {character.metadata.identity_profile.face_and_features}</p>}
                    {character.metadata.identity_profile.hair && <p><b>Hair:</b> {character.metadata.identity_profile.hair}</p>}
                    {character.metadata.identity_profile.body_and_build && <p><b>Build:</b> {character.metadata.identity_profile.body_and_build}</p>}
                    {character.metadata.identity_profile.default_wardrobe && <p><b>Default wardrobe:</b> {character.metadata.identity_profile.default_wardrobe}</p>}
                    {character.metadata.identity_profile.signature_details?.length > 0 && <p><b>Signature details:</b> {character.metadata.identity_profile.signature_details.join(", ")}</p>}
                    {character.metadata.identity_profile.wardrobe_variants?.length > 0 && <p><b>Wardrobe variants:</b> {character.metadata.identity_profile.wardrobe_variants.join("; ")}</p>}
                    {character.metadata.identity_profile.reference_prompt && <details className="drama-prompt-details"><summary>View character reference prompt</summary><p>{character.metadata.identity_profile.reference_prompt}</p></details>}
                  </div>}
                </article>
              ))}
            </section>
            <section className="drama-detail-section">
              <h2>Scenes</h2>
              {details.scenes.length === 0 ? <p className="drama-empty-note">Wala pang scenes sa project na ito.</p> : details.scenes.map(scene => (
                <article className="drama-detail-card drama-scene-card" key={scene.id}>
                  <div className="saved-project-card-top"><span className="saved-project-status">{scene.generation_status || "draft"}</span><span className="drama-detail-muted">Scene {scene.scene_number} · Version {scene.version}</span></div>
                  <h3>{scene.title || `Scene ${scene.scene_number}`}</h3>
                  {scene.purpose && <p><b>Purpose:</b> {scene.purpose}</p>}
                  {(scene.location || scene.time_of_day || scene.duration_seconds) && <p className="drama-detail-muted">{[scene.location, scene.time_of_day, scene.duration_seconds ? `${scene.duration_seconds}s` : ""].filter(Boolean).join(" · ")}</p>}
                  {scene.metadata?.scene_plan && <div className="drama-dialogue"><b>Scene production plan</b>{scene.metadata.scene_plan.slug && <p><b>Slug:</b> {scene.metadata.scene_plan.slug}</p>}{scene.metadata.scene_plan.shot_type && <p><b>Shot:</b> {scene.metadata.scene_plan.shot_type}</p>}{scene.metadata.scene_plan.camera_angle && <p><b>Camera angle:</b> {scene.metadata.scene_plan.camera_angle}</p>}{scene.metadata.scene_plan.camera_movement && <p><b>Camera movement:</b> {scene.metadata.scene_plan.camera_movement}</p>}{scene.metadata.scene_plan.audio_cues?.length > 0 && <p><b>Audio cues:</b> {scene.metadata.scene_plan.audio_cues.join("; ")}</p>}{scene.metadata.scene_plan.dialogue_timing?.length > 0 && <div><b>Dialogue timing</b>{scene.metadata.scene_plan.dialogue_timing.map((timing, index) => <p key={index}>{timing.speaker || "Speaker"}: {timing.start_seconds ?? "?"}s–{timing.end_seconds ?? "?"}s</p>)}</div>}</div>}
                  {scene.action && <p><b>Action:</b> {scene.action}</p>}
                  {Array.isArray(scene.dialogue) && scene.dialogue.length > 0 && <div className="drama-dialogue"><b>Dialogue</b>{scene.dialogue.map((line, index) => <p key={index}><strong>{line.speaker || "Speaker"}:</strong> {line.line}</p>)}</div>}
                  {Array.isArray(scene.metadata?.character_keys) && scene.metadata.character_keys.length > 0 && <p><b>Characters in scene:</b> {scene.metadata.character_keys.map(key => details.characters.find(character => character.character_key === key)?.name || key).join(", ")}</p>}
                  {scene.positive_prompt && <details className="drama-prompt-details"><summary>View image prompt</summary><p>{scene.positive_prompt}</p></details>}
                  {scene.negative_prompt && <details className="drama-prompt-details"><summary>View negative prompt</summary><p>{scene.negative_prompt}</p></details>}
                </article>
              ))}
            </section>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="drama-creator panel">
      <div className="section-kicker">GERSA AI DRAMA CREATOR</div>
      <h1>AI Drama Studio</h1>
      <p className="drama-intro">Gumawa ng kuwento, pumili ng visual production style at target runtime, at i-save ang structured drama project sa iyong GERSA account. Ang V1 ay naghahanda ng story, characters, episodes at scene prompts; hindi pa ito nagre-render ng finished video.</p>
      <form className="drama-form" onSubmit={generateDrama}>
        <label htmlFor="drama-test-prompt">Drama idea / request</label>
        <textarea id="drama-test-prompt" value={prompt} onChange={event => setPrompt(event.target.value)} rows={5} maxLength={10000} disabled={busy}/>
        <div className="drama-production-settings">
          <label>
            Video style
            <select value={productionMode} onChange={event => setProductionMode(event.target.value)} disabled={busy}>
              <option value="all">All styles — realistic, animated and image-based</option>
              <option value="cinematic">Cinematic realistic</option>
              <option value="animated">Animated / 3D / anime</option>
              <option value="image-based">Image-based drama</option>
            </select>
          </label>
          <label>
            Target duration
            <select value={durationPreset} onChange={event => setDurationPreset(event.target.value)} disabled={busy}>
              <option value="micro">10–30 seconds</option>
              <option value="short">1–5 minutes</option>
              <option value="episode">5–30 minutes</option>
              <option value="feature">30–120 minutes</option>
            </select>
          </label>
          <label>
            Scene count
            <select value={sceneCount} onChange={event => setSceneCount(event.target.value)} disabled={busy}>
              <option value="auto">Automatic — AI chooses from story and runtime</option>
              {[3, 5, 8, 12, 18, 24, 30, 40].map(count => <option key={count} value={count}>{count} scenes</option>)}
            </select>
          </label>
        </div>
        <div className="drama-form-meta">Story engine: GERSA AI · Current text execution: Groq · Scene planning only; video rendering is a later phase.</div>
        <button className="ai-studio-send drama-submit" type="submit" disabled={busy || !prompt.trim()}>{busy ? "GERSA is creating your drama..." : "Generate and save project"}</button>
      </form>
      {busy && <div className="drama-status" role="status">Generating the drama and saving its project, episode, characters and scenes. Please wait.</div>}
      {error && <div className="drama-error" role="alert"><b>Hindi natuloy ang generation.</b><p>{error}</p></div>}
      {result && <div className="drama-success" role="status">
        <div className="section-kicker">API REQUEST SUCCESSFUL · HTTP 201</div>
        <h2>{result.project?.title || "Drama project created"}</h2>
        <p>{result.project?.premise || "Na-save ang drama project."}</p>
        <div className="drama-result-stats">
          <span><b>{result.characters?.length ?? 0}</b> Characters</span><span><b>{result.scenes?.length ?? 0}</b> Scenes</span>
          <span><b>{result.episode?.episode_number ?? 1}</b> Episode</span><span><b>{result.project?.metadata?.production_profile?.durationLabel || "Selected duration"}</b> Target duration</span>
          <span><b>{result.provider || "groq"}</b> Provider</span>
        </div>
        <p className="drama-save-note">Na-save ang project. Na-refresh na rin ang iyong saved-project list.</p>
      </div>}
      <section className="saved-projects" aria-labelledby="saved-projects-heading">
        <div className="saved-projects-heading">
          <div><div className="section-kicker">YOUR WORKSPACE</div><h2 id="saved-projects-heading">Saved Projects</h2><p className="drama-intro">Mga project na nababasa ng kasalukuyang naka-sign-in na account.</p></div>
          <button type="button" className="saved-projects-refresh" onClick={loadProjects} disabled={projectsBusy}>{projectsBusy ? "Loading..." : "Refresh list"}</button>
        </div>
        {projectsBusy && <p className="drama-status" role="status">Loading your saved projects...</p>}
        {deleteNotice && <p className="drama-save-note" role="status">{deleteNotice}</p>}
        {deleteError && <div className="drama-error" role="alert"><b>Hindi na-delete ang project.</b><p>{deleteError}</p></div>}
        {projectsError && <div className="drama-error" role="alert"><b>Hindi ma-load ang projects.</b><p>{projectsError}</p><p>Siguraduhing deployed ang latest GERSA update at tama ang access policy ng database table.</p></div>}
        {!projectsBusy && !projectsError && projects.length === 0 && <div className="saved-projects-empty"><h3>Wala pang saved projects</h3><p>Kapag gumawa ka ng project gamit ang form sa itaas, lalabas ito rito.</p></div>}
        {!projectsBusy && !projectsError && projects.length > 0 && <div className="saved-project-list">
          {projects.map(project => <article className="saved-project-card" key={project.id}>
            <div className="saved-project-card-top"><span className="saved-project-status">{project.status || "saved"}</span><time dateTime={project.created_at || undefined}>{formatDate(project.created_at)}</time></div>
            <h3>{project.title || "Untitled project"}</h3>
            {project.premise && <p>{project.premise}</p>}
            <div className="saved-project-meta">{project.genre && <span>{project.genre}</span>}{project.language && <span>{project.language}</span>}{project.visual_style && <span>{project.visual_style}</span>}{project.metadata?.production_profile?.durationLabel && <span>{project.metadata.production_profile.durationLabel}</span>}</div>
            <div className="saved-project-actions">
              <button type="button" className="drama-open-project" onClick={() => openProject(project)} disabled={detailsBusy || deleteBusy}>Open project <span aria-hidden="true">→</span></button>
              <button type="button" className="drama-delete-project" onClick={() => deleteProject(project)} disabled={deleteBusy || detailsBusy} aria-label={"Delete " + (project.title || "untitled project")}>
                {deleteBusy && projectToDelete === project.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </article>)}
        </div>}
      </section>
      <p className="drama-footnote">Ang listahang ito at ang project details ay direktang nagbabasa mula sa Supabase gamit ang kasalukuyang login session. Ang database Row Level Security ang nagtatakda kung aling records ang puwedeng makita ng member.</p>
    </section>
  );
}
