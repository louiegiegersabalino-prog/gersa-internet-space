import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const migration = await readFile(
  new URL("../supabase/migrations/20261212000000_drama_scene_version_history.sql", import.meta.url),
  "utf8"
);
const editor = await readFile(
  new URL("../src/components/DramaProjectEditor.jsx", import.meta.url),
  "utf8"
);
const workspace = await readFile(
  new URL("../src/components/DramaCreator.jsx", import.meta.url),
  "utf8"
);

describe("GERSA Drama scene version history contract", () => {
  it("uses a narrowly granted definer function and locks the owner-scoped scene row", () => {
    expect(migration).toMatch(/security definer/i);
    expect(migration).toContain("auth.uid()");
    expect(migration).toMatch(/for update/i);
    expect(migration).toContain("p_project_id");
    expect(migration).toMatch(/set search_path = ''/i);
    expect(migration).toMatch(/where id = p_scene_id[\s\S]*?and project_id = p_project_id[\s\S]*?and user_id = auth\.uid\(\)/i);
  });

  it("rejects stale edits with optimistic version checking", () => {
    expect(migration).toContain("p_expected_version is null or p_expected_version < 1");
    expect(migration).toContain("v_scene.version <> p_expected_version");
    expect(migration).toContain("using errcode = '40001'");
    expect(editor).toContain("p_expected_version: editing.expectedVersion");
  });

  it("preserves the member's unsaved draft after a stale scene revision conflict", () => {
    expect(editor).toContain("function isStaleSceneRevision(error)");
    expect(editor).toContain('error?.code === "40001"');
    expect(editor).toContain("Nananatili sa form ang iyong unsaved draft");
    expect(editor).toContain("kopyahin muna ang mga pagbabago bago isara ang editor");
    expect(editor).not.toMatch(/isStaleSceneRevision\(saveError\)[\s\S]{0,250}setEditing\(null\)/);
  });

  it("records the previous snapshot before applying the new scene values", () => {
    const snapshotIndex = migration.indexOf("insert into public.drama_scene_versions");
    const updateIndex = migration.indexOf("update public.drama_scenes");
    expect(snapshotIndex).toBeGreaterThan(-1);
    expect(updateIndex).toBeGreaterThan(snapshotIndex);
    expect(migration).toContain("version = version + 1");
    expect(migration).toContain("script_snapshot");
  });

  it("keeps revision snapshots read-only to clients and blocks direct writes", () => {
    expect(migration).toContain("for select to authenticated");
    expect(migration).toContain("revoke all on table public.drama_scene_versions from public, anon, authenticated");
    expect(migration).toContain("grant select on table public.drama_scene_versions to authenticated");
    expect(migration).not.toMatch(/on public\.drama_scene_versions for (insert|update|delete|all)/i);
  });

  it("blocks direct scene updates so every edit must create a revision through the RPC", () => {
    expect(migration).toContain('drop policy if exists "Members manage their own drama scenes"');
    expect(migration).toContain('on public.drama_scenes for select to authenticated');
    expect(migration).toContain('on public.drama_scenes for insert to authenticated');
    expect(migration).toContain('on public.drama_scenes for delete to authenticated');
    expect(migration).toContain("revoke update on table public.drama_scenes from public, anon, authenticated");
    expect(migration).not.toMatch(/on public\.drama_scenes for (update|all)/i);
  });

  it("scopes revision reads to the authenticated owner", () => {
    expect(migration).toContain('on public.drama_scene_versions for select to authenticated');
    expect(migration).toContain('using (auth.uid() = user_id);');
  });

  it("limits the RPC to authenticated members and validates incoming fields", () => {
    expect(migration).toContain("revoke all on function public.save_drama_scene_revision");
    expect(migration).toContain("to authenticated");
    expect(migration).toContain("unsupported fields");
    expect(migration).toContain("Dialogue must be a JSON array");
    expect(migration).toContain("positive whole number or null");
  });

  it("loads and displays prior scene revisions in the project workspace", () => {
    expect(workspace).toContain('.from("drama_scene_versions")');
    expect(workspace).toContain(".in(\"scene_id\", sceneIds)");
    expect(editor).toContain("renderSceneHistory(record)");
    expect(editor).toContain("Version history");
    expect(editor).toContain("snapshot.purpose");
    expect(editor).toContain("snapshot.location");
    expect(editor).toContain("snapshot.time_of_day");
    expect(editor).toContain("snapshot.duration_seconds");
    expect(editor).toContain("snapshot.negative_prompt");
  });

  it("keeps scene editing usable when the additive RPC migration has not been applied", () => {
    expect(editor).toContain("isMissingRevisionRpc");
    expect(editor).toContain("Na-save ang scene, pero hindi pa active ang version history");
  });
});
