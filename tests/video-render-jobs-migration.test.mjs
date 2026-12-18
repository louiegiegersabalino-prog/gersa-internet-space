import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  new URL("../supabase/migrations/20261217000100_create_video_render_jobs.sql", import.meta.url),
  "utf8"
);

describe("video render jobs migration safeguards", () => {
  it("keeps the authenticated owner non-null when a project is deleted", () => {
    expect(migration).toMatch(/user_id uuid not null references auth\.users\(id\) on delete cascade/i);
    expect(migration).toMatch(
      /foreign key \(project_id, user_id\)\s+references public\.drama_projects\(id, user_id\) on delete set null \(project_id\)/i
    );
  });

  it("keeps the authenticated owner non-null when a scene is deleted", () => {
    expect(migration).toMatch(
      /foreign key \(scene_id, user_id\)\s+references public\.drama_scenes\(id, user_id\) on delete set null \(scene_id\)/i
    );
  });

  it("enforces owner-scoped reads and prevents client-side writes", () => {
    expect(migration).toMatch(/alter table public\.video_render_jobs enable row level security/i);
    expect(migration).toMatch(/using \(auth\.uid\(\) = user_id\)/i);
    expect(migration).toMatch(/revoke all on table public\.video_render_jobs from public, anon, authenticated/i);
    expect(migration).toMatch(/grant select on table public\.video_render_jobs to authenticated/i);
  });
});
