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

export default function DramaProjectEditor({ project, details, onSaved }) {
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function startEdit(type, record) {
    setEditing({ type, id: record.id });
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

      let query = supabase.from(table).update(payload).eq("id", editing.id);
      if (editing.type !== "project") query = query.eq("project_id", project.id);
      const { data, error: updateError } = await query.select("*").single();
      if (updateError) throw updateError;
      if (!data) throw new Error("Walang na-update na record. Suriin ang account access at RLS policy.");

      setEditing(null);
      setValues({});
      setNotice("Matagumpay na na-save ang changes.");
      await onSaved?.(editing.type === "project" ? data : null);
    } catch (saveError) {
      setError(saveError.message || "Hindi na-save ang changes. Subukan muli.");
    } finally {
      setBusy(false);
    }
  }

  function renderEditor(type, record) {
    const isEditing = editing?.type === type && editing.id === record.id;
    if (!isEditing) {
      return <button type="button" className="drama-edit-button" onClick={() => startEdit(type, record)}>Edit</button>;
    }
    return (
      <form className="drama-edit-form" onSubmit={saveEdit}>
        {EDITABLE_FIELDS[type].map(([key, label, kind]) => (
          <label className="drama-edit-field" key={key}>
            {label}
            {kind === "textarea" || kind === "json" ? (
              <textarea
                rows={kind === "json" ? 7 : 4}
                value={values[key] ?? ""}
                onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
                disabled={busy}
                spellCheck={kind !== "json"}
              />
            ) : (
              <input
                type={kind === "number" ? "number" : "text"}
                min={kind === "number" ? "1" : undefined}
                value={values[key] ?? ""}
                onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
                disabled={busy}
              />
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
        {editing?.type === "project" && renderEditor("project", project)}
      </article>
      {details.episodes.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>Episode {record.episode_number}</h3>{renderEditor("episode", record)}</div>
          {editing?.type === "episode" && editing.id === record.id && renderEditor("episode", record)}
        </article>
      ))}
      {details.characters.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>{record.name}</h3>{renderEditor("character", record)}</div>
          {editing?.type === "character" && editing.id === record.id && renderEditor("character", record)}
        </article>
      ))}
      {details.scenes.map(record => (
        <article className="drama-edit-card" key={record.id}>
          <div className="drama-edit-card-title"><h3>Scene {record.scene_number}: {record.title}</h3>{renderEditor("scene", record)}</div>
          {editing?.type === "scene" && editing.id === record.id && renderEditor("scene", record)}
        </article>
      ))}
      <p className="drama-footnote">Note: Ang edit form na ito ay hindi gumagawa ng bagong version history record. Ang current record ang ina-update; idaragdag ang version history matapos ma-verify ang aktuwal na database schema.</p>
    </section>
  );
}
