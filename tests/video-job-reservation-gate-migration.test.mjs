import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  new URL("../supabase/migrations/20261218000100_video_job_reservation_gate.sql", import.meta.url),
  "utf8"
);

describe("video job reservation gate migration", () => {
  it("starts disabled and fails closed without approved limits", () => {
    expect(migration).toMatch(/enabled boolean not null default false/i);
    expect(migration).toMatch(/max_active_per_user integer\s+check \(max_active_per_user is null or max_active_per_user > 0\)/i);
    expect(migration).toMatch(/max_active_global integer\s+check \(max_active_global is null or max_active_global > 0\)/i);
    expect(migration).toMatch(/values \(true, false, null, null\)/i);
    expect(migration).toMatch(/'VIDEO_GENERATION_DISABLED'/);
  });

  it("serializes reservation checks with a policy-row lock", () => {
    expect(migration).toMatch(/where singleton = true\s+for update/i);
    expect(migration.indexOf("for update")).toBeLessThan(migration.indexOf("where j.user_id = p_user_id"));
    expect(migration).toMatch(/v_policy_found := found/i);
    expect(migration).toMatch(/if not v_policy_found/i);
    expect(migration).toMatch(/max_active_per_user/);
    expect(migration).toMatch(/max_active_global/);
  });

  it("returns the existing job for an idempotent replay", () => {
    expect(migration).toMatch(/where j\.user_id = p_user_id\s+and j\.idempotency_key = p_idempotency_key/i);
    expect(migration).toMatch(/select v_existing_job_id, false, null::text/i);
    expect(migration).toMatch(/is distinct from p_project_id/i);
    expect(migration).toMatch(/is distinct from p_scene_id/i);
    expect(migration).toMatch(/IDEMPOTENCY_KEY_REUSED/);
  });

  it("checks that the project and scene belong to the same member and project", () => {
    expect(migration).toMatch(/p\.id = p_project_id\s+and p\.user_id = p_user_id/i);
    expect(migration).toMatch(/s\.id = p_scene_id\s+and s\.project_id = p_project_id\s+and s\.user_id = p_user_id/i);
  });

  it("counts only active jobs before creating a reservation", () => {
    expect(migration).toMatch(/'queued', 'submitting', 'needs_reconciliation', 'provider_processing',\s+'downloading', 'validating'/i);
    expect(migration).toMatch(/insert into public\.video_render_jobs/i);
  });

  it("keeps ambiguous provider submissions active during reconciliation", () => {
    expect(migration).toMatch(/'needs_reconciliation'/);
    expect(migration).toMatch(/when 'submitting' then p_new_status in \('provider_processing', 'needs_reconciliation', 'failed'\)/i);
    expect(migration).toMatch(/when 'needs_reconciliation' then p_new_status in/i);
    expect(migration).toMatch(/needs_reconciliation remains an active state/i);
  });

  it("restricts state changes to an idempotent server-only transition RPC", () => {
    expect(migration).toMatch(/create or replace function public\.transition_video_render_job\(\s*p_job_id uuid,\s*p_new_status text,\s*p_safe_error_code text default null,\s*p_submission_definitely_not_created boolean default false,\s*p_provider_task_confirmed_terminal boolean default false\s*\)/i);
    expect(migration).toMatch(/for update/i);
    expect(migration).toMatch(/v_job\.status = p_new_status/i);
    expect(migration).toMatch(/'INVALID_STATE_TRANSITION'/);
    expect(migration).toMatch(/revoke all on function public\.transition_video_render_job\(uuid, text, text, boolean, boolean\)\s+from public, anon, authenticated/i);
    expect(migration).toMatch(/grant execute on function public\.transition_video_render_job\(uuid, text, text, boolean, boolean\)\s+to service_role/i);
  });

  it("requires confirmed provider outcomes before terminal transitions and saves only after validation", () => {
    expect(migration).toMatch(/drop function if exists public\.transition_video_render_job\(uuid, text, text\)/i);
    expect(migration).toMatch(/OUTPUT_METADATA_REQUIRED/);
    expect(migration).toMatch(/v_job\.output_storage_path/);
    expect(migration).toMatch(/v_job\.output_mime_type not in \('video\/mp4', 'video\/webm'\)/i);
    expect(migration).toMatch(/v_job\.output_size_bytes is null/i);
    expect(migration).toMatch(/v_job\.output_duration_seconds is null/i);
    expect(migration).toMatch(/PROVIDER_TASK_ID_REQUIRED/);
    expect(migration).toMatch(/nullif\(btrim\(v_job\.provider_task_id\), ''\) is null/i);
    expect(migration).toMatch(/SUBMISSION_OUTCOME_UNKNOWN/);
    expect(migration).toMatch(/PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN/);
    expect(migration).toMatch(/when 'validating' then p_new_status in \('saved', 'failed'\)/i);
    expect(migration).not.toMatch(/when 'provider_processing' then p_new_status in \([^)]*'saved'/i);
    expect(migration).toMatch(/p_submission_definitely_not_created boolean default false/i);
    expect(migration).toMatch(/p_provider_task_confirmed_terminal boolean default false/i);
  });

  it("keeps policy and reservation RPC inaccessible to browser roles", () => {
    expect(migration).toMatch(/revoke all on table public\.video_render_job_policy from public, anon, authenticated, service_role/i);
    expect(migration).toMatch(/revoke all on function public\.reserve_video_render_job\(uuid, uuid, uuid, uuid\)\s+from public, anon, authenticated/i);
    expect(migration).toMatch(/grant execute on function public\.reserve_video_render_job\(uuid, uuid, uuid, uuid\)\s+to service_role/i);
  });

  it("does not contact a provider or configure an API key", () => {
    expect(migration).not.toMatch(/https?:\/\//i);
    expect(migration).not.toMatch(/BIGMODEL_API_KEY/i);
  });
});
