import { useState } from "react";
import { supabase } from "../lib/supabase";

const EDITABLE_FIELDS = {
  project: [
    ["title", "Project title", "text"],
    ["premise", "Description / premise", "textarea"],
    ["genre", "Genre", "text"],
    ["language", "Language", "text"],
    ["visual_style", "Visual style", "text"]
  ],
  episode: [
    ["title", "Episode title", "text"],
    ["synopsis", "Synopsis", "textarea"]
  ],
  character: [
    ["name", "Character name", "text"],
    ["age_range", "Age range", "text"],
    ["personality", "Personality", "textarea"],
    ["visual_description", "Visual description", "textarea"]
  ],
  scene: [
    ["title", "Scene title", "text"],
    ["purpose", "Purpose", "textarea"],
    ["location", "Location", "text"],
    ["time_of_day", "Time of day", "text"],
    ["duration_seconds", "Duration (seconds)", "number"],
    ["action", "Action", "textarea"],
    ["dialogue", "Dialogue (JSON)", "json"],
    ["positive_prompt", "Image prompt", "textarea"],
    ["negative_prompt", "Negative prompt", "textarea"]
  ]
};

function initialValues(type, record) {
  const values = {};
  for (const [key] of EDITABLE_FIELDS[type]) {
    values[key] = key === "dialogue"
      ? JSON.stringify(Array.isArray(record[key]) ? record[key] : [], null, 2)
      : record[key] ?? "";
  }
  return values;
}

function isMissingRevisionRpc(error) {
  return error?.code === "PGRST202"
    || error?.code === "42883"
    || /save_drama_scene_revision.*(not found|does not exist)|could not find the function/i.test(error?.message || "");
}

function isStaleSceneRevision(error) {
  return error?.code === "40001"
    || /changed since it was opened|reload it before saving/i.test(error?.message || "");
}

function formatVersionDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-PH", {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
  }).format(date);
}

export default function DramaProjectEditor({ project, details, onSaved }) {
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function startEdit(type, record) {
    setEditing({ type, id: record.id, expectedVersion: record.version ?? 1 });
    setValues(initialValues(type, record));
    setError("");
    setNotice("");
  }

  function cancelEdit() {
    setEditing(null);
    setValues({});
    setError("");
  }

  async function saveEdit(event) {
    event.preventDefault();
    if (!editing || busy || !supabase) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {};
      for (const [key, , kind] of EDITABLE_FIELDS[editing.type]) {
        const value = values[key];
        if (kind === "number") {
          const parsed = value === "" ? null : Number(value);
          if (parsed !== null && (!Number.isInteger(parsed) || parsed < 1)) {
            throw new Error("Ang duration ay dapat positive whole number.");
          }
          payload[key] = parsed;
        } else if (kind === "json") {
          let parsed;
          try { parsed = JSON.parse(value || "[]"); }
          catch { throw new Error("Hindi valid ang Dialogue JSON. Suriin ang format."); }
          if (!Array.isArray(parsed) || parsed.some(line => !line || typeof line !== "object" || Array.isArray(line))) {
            throw new Error("Ang Dialogue ay dapat JSON array ng speaker at line.");
          }
          payload[key] = parsed.map(line => ({
            speaker: typeof line.speaker === "string" ? line.speaker.trim() : "",
            line: typeof line.line === "string" ? line.line.trim() : ""
          }));
        } else {
          payload[key] = typeof value === "string" ? value.trim() : "";
        }
      }

      const table = {
        project: "drama_projects",
        episode: "drama_episodes",
        character: "drama_characters",
        scene: "drama_scenes"
      }[editing.type];

      let savedWithHistory = false;
      let updatedRecord = null;
      if (editing.type === "scene") {
        const { error: revisionError } = await supabase.rpc("save_drama_scene_revision", {
          p_scene_id: editing.id,
          p_project_id: project.id,
          p_expected_version: editing.expectedVersion,
          p_payload: payload,
          p_change_summary: "Edited in GERSA Drama Workspace"
        });

        if (revisionError && !isMissingRevisionRpc(revisionError)) throw revisionError;

        if (!revisionError) {
          savedWithHistory = true;
        } else {
          // Keep editing available if the member has not applied the additive history migration yet.
          const { data, error: updateError } = await supabase
            .from(table)
            .update(payload)
            .eq("id", editing.id)
            .eq("project_id", project.id)
            .select("*")
            .single();
          if (updateError) throw updateError;
          if (!data) throw new Error("Walang na-update na record. Suriin ang account access at RLS policy.");
          updatedRecord = data;
        }
      } else {
        let query = supabase.from(table).update(payload).eq("id", editing.id);
        if (editing.type !== "project") query = query.eq("project_id", project.id);
        const { data, error: updateError } = await query.select("*").single();
        if (updateError) throw updateError;
        if (!data) throw new Error("Walang na-update na record. Suriin ang account access at RLS policy.");
        updatedRecord = data;
      }

      setEditing(null);
      setValues({});
      setNotice(editing.type === "scene"
        ? savedWithHistory
          ? "Na-save ang scene at naitala ang dating version sa history."
          : "Na-save ang scene, pero hindi pa active ang version history. I-apply muna ang bagong Supabase migration para sa revision snapshots."
        : "Matagumpay na na-save ang changes.");
      await onSaved?.(editing.type === "project" ? updatedRecord : null);
    } catch (saveError) {
      if (editing.type === "scene" && isStaleSceneRevision(saveError)) {
        // Keep the unsaved form values visible so a version conflict never silently
        // discards the member's draft. Saving remains blocked by the stale version.
        setError("Hindi na-save dahil may mas bagong version na ang scene. Nananatili sa form ang iyong unsaved draft—kopyahin muna ang mga pagbabago bago isara ang editor at buksan muli ang project para makuha ang latest version.");
      } else {
        setError(saveError.message || "Hindi na-save ang changes. Subukan muli.");
      }
    } finally {
      setBusy(false);
    }
  }

  function renderEditor(type, record) {
    const isEditing = editing?.type === type && editing.id === record.id;
    if (isEditing) return null;
    return <button type="button" className="drama-edit-button" onClick={() => startEdit(type, record)}>Edit</button>;
  }

  function renderEditForm(type, record) {
    return (
      <form className="drama-edit-form" onSubmit={saveEdit}>
        {EDITABLE_FIELDS[type].map(([key, label, kind]) => (
          <label className="drama-edit-field" key={key}>
            {label}
            {kind === "textarea" || kind === "json" ? (
              <textarea rows={kind === "json" ? 7 : 4} value={values[key] ?? ""}
                onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
                disabled={busy} spellCheck={kind !== "json"} />
            ) : (
              <input type={kind === "number" ? "number" : "text"} min={kind === "number" ? "1" : undefined}
                value={values[key] ?? ""}
                onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
                disabled={busy} />
            )}
          </label>
        ))}
        <div className="drama-edit-actions">
          <button className="drama-edit-save" type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
          <button className="drama-edit-cancel" type="button" onClick={cancelEdit} disabled={busy}>Cancel</button>
        </div>
      </form>
    );
  }

  function renderSceneHistory(scene) {
    const versions = (details.sceneVersions || [])
      .filter(version => version.scene_id === scene.id)
      .sort((a, b) => b.version_number - a.version_number);

    return (
      <details className="drama-scene-history">
        <summary>Version history ({versions.length})</summary>
        {versions.length === 0 ? (
          <p className="drama-empty-note">Wala pang previous revision na naka-save para sa scene na ito.</p>
        ) : versions.map(version => {
          const snapshot = version.script_snapshot || {};
          return (
            <article className="drama-scene-history-item" key={version.id}>
              <div className="drama-scene-history-heading">
                <strong>Version {version.version_number}</strong>
                <span>{formatVersionDate(version.created_at)}</span>
              </div>
              {version.change_summary && <p>{version.change_summary}</p>}
              {snapshot.title && <p><b>Title:</b> {snapshot.title}</p>}
              {snapshot.purpose && <p><b>Purpose:</b> {snapshot.purpose}</p>}
              {snapshot.location && <p><b>Location:</b> {snapshot.location}</p>}
              {snapshot.time_of_day && <p><b>Time:</b> {snapshot.time_of_day}</p>}
              {Number.isInteger(snapshot.duration_seconds) && <p><b>Duration:</b> {snapshot.duration_seconds} seconds</p>}
              {snapshot.action && <p><b>Previous action:</b> {snapshot.action}</p>}
              {Array.isArray(snapshot.dialogue) && snapshot.dialogue.length > 0 && (
                <div className="drama-dialogue">
                  <b>Previous dialogue</b>
                  {snapshot.dialogue.map((line, index) => (
                    <p key={index}><strong>{line.speaker || "Speaker"}:</strong> {line.line || ""}</p>
                  ))}
                </div>
              )}
              {snapshot.negative_prompt && (
                <details className="drama-prompt-details">
                  <summary>View previous negative prompt</summary>
                  <p>{snapshot.negative_prompt}</p>
                </details>
              )}
              {version.prompt_snapshot && (
                <details className="drama-prompt-details">
                  <summary>View previous image prompt</summary>
                  <p>{version.prompt_snapshot}</p>
                </details>
              )}
            </article>
          );
        })}
      </details>
    );
  }

  return (
    <section className="drama-edit-workspace" aria-label="Project editing controls">
      <div className="drama-edit-heading">
        <div><div className="section-kicker">PROJECT CONTROLS</div><h2>Edit your drama project</h2></div>
        <p>Ang changes ay ise-save sa GERSA account mo gamit ang kasalukuyang login session.</p>
      </div>
      {error && <div className="drama-error" role="alert">{error}</div>}
      {notice && <p className="drama-save-note" role="status">{notice}</p>}
      <article className="drama-edit-card">
        <div className="drama-edit-card-title"><h3>Project details</h3>{renderEditor("project", project)}</div>
        {editing?.type === "project" && renderEditForm("project", project)}
      </article>
      {details.episodes.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>Episode {record.episode_number}</h3>{renderEditor("episode", record)}</div>
          {editing?.type === "episode" && editing.id === record.id && renderEditForm("episode", record)}
        </article>
      ))}
      {details.characters.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>{record.name}</h3>{renderEditor("character", record)}</div>
          {editing?.type === "character" && editing.id === record.id && renderEditForm("character", record)}
        </article>
      ))}
      {details.scenes.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>Scene {record.scene_number}: {record.title}</h3>{renderEditor("scene", record)}</div>
          {editing?.type === "scene" && editing.id === record.id && renderEditForm("scene", record)}
          {renderSceneHistory(record)}
        </article>
      ))}
      <p className="drama-footnote">Scene edits create an atomic snapshot of the previous version when the GERSA scene-history migration is active. Project, episode, and character edit history is a separate planned enhancement.</p>
    </section>
  );
}
