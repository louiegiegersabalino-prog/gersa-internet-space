-- GERSA video render jobs: server-owned provider state and private output metadata.
-- Apply only after reviewing PR #94. No provider API is called by this migration.
-- Clients may read their own jobs; all writes are server-side via the Supabase service role.

create table if not exists public.video_render_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid,
  scene_id uuid,
  provider text not null default 'bigmodel'
    check (provider = 'bigmodel'),
  model text not null default 'cogvideox-flash'
    check (model = 'cogvideox-flash'),
  provider_task_id text,
  idempotency_key uuid not null,
  status text not null default 'queued'
    check (status in (
      'queued',
      'submitting',
      'needs_reconciliation',
      'provider_processing',
      'downloading',
      'validating',
      'saved',
      'failed',
      'cancelled',
      'expired'
    )),
  safe_error_code text
    check (safe_error_code is null or safe_error_code ~ '^[A-Z0-9_]{1,64}$'),
  output_storage_path text,
  output_mime_type text,
  output_size_bytes bigint
    check (output_size_bytes is null or output_size_bytes > 0),
  output_duration_seconds numeric(8,2)
    check (output_duration_seconds is null or output_duration_seconds > 0),
  request_metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(request_metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, idempotency_key),
  unique (provider_task_id),
  foreign key (project_id, user_id)
    references public.drama_projects(id, user_id) on delete set null (project_id),
  foreign key (scene_id, user_id)
    references public.drama_scenes(id, user_id) on delete set null (scene_id)
);

create index if not exists video_render_jobs_user_created_idx
  on public.video_render_jobs(user_id, created_at desc);

create index if not exists video_render_jobs_active_idx
  on public.video_render_jobs(status, created_at)
  where status in ('queued', 'submitting', 'needs_reconciliation', 'provider_processing', 'downloading', 'validating');

alter table public.video_render_jobs enable row level security;

drop policy if exists "Members read their own video render jobs" on public.video_render_jobs;
create policy "Members read their own video render jobs"
  on public.video_render_jobs
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Provider IDs, job state, error fields, and output paths must never be client-writable.
revoke all on table public.video_render_jobs from public, anon, authenticated;
grant select on table public.video_render_jobs to authenticated;

comment on table public.video_render_jobs is
  'Server-managed video render jobs. Member reads are owner-scoped; all writes require server-side service-role access.';
comment on column public.video_render_jobs.request_metadata is
  'Validated non-secret settings only. Never store prompts, bearer tokens, API keys, signed URLs, or raw media here.';
comment on column public.video_render_jobs.output_storage_path is
  'Private gersa-personal-storage object path owned by user_id; never a public provider URL.';
