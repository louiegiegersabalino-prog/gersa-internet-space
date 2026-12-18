-- Atomic, dormant reservation gate for GERSA video render jobs.
-- This migration does not enable generation or call a provider.
-- Limits remain NULL and enabled=false until an explicitly approved policy is configured.

create table if not exists public.video_render_job_policy (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  max_active_per_user integer
    check (max_active_per_user is null or max_active_per_user > 0),
  max_active_global integer
    check (max_active_global is null or max_active_global > 0),
  updated_at timestamptz not null default now()
);

insert into public.video_render_job_policy (
  singleton, enabled, max_active_per_user, max_active_global
)
values (true, false, null, null)
on conflict (singleton) do nothing;

alter table public.video_render_job_policy enable row level security;
revoke all on table public.video_render_job_policy from public, anon, authenticated, service_role;

-- The single policy-row lock serializes reservations, so simultaneous requests
-- cannot both claim the final global or per-user slot.
-- p_user_id is trusted only because EXECUTE is restricted to service_role.
-- The authenticated Pages Function must derive it from the validated member session.
create or replace function public.reserve_video_render_job(
  p_user_id uuid,
  p_project_id uuid,
  p_scene_id uuid,
  p_idempotency_key uuid
)
returns table (job_id uuid, created boolean, error_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_policy public.video_render_job_policy%rowtype;
  v_existing_job_id uuid;
  v_existing_project_id uuid;
  v_existing_scene_id uuid;
  v_user_active integer;
  v_global_active integer;
  v_new_job_id uuid;
  v_policy_found boolean;
begin
  if p_user_id is null
    or p_project_id is null
    or p_scene_id is null
    or p_idempotency_key is null then
    return query select null::uuid, false, 'INVALID_REQUEST'::text;
    return;
  end if;

  -- Serialize before checking idempotency. Otherwise two simultaneous
  -- requests with the same key could both observe no job before either inserts.
  select *
    into v_policy
    from public.video_render_job_policy
   where singleton = true
   for update;
  v_policy_found := found;

  -- Idempotent replay returns the original job even if new reservations
  -- have since been disabled. It never creates a second job.
  select j.id, j.project_id, j.scene_id
    into v_existing_job_id, v_existing_project_id, v_existing_scene_id
    from public.video_render_jobs j
   where j.user_id = p_user_id
     and j.idempotency_key = p_idempotency_key;

  if v_existing_job_id is not null then
    if v_existing_project_id is distinct from p_project_id
      or v_existing_scene_id is distinct from p_scene_id then
      return query select null::uuid, false, 'IDEMPOTENCY_KEY_REUSED'::text;
      return;
    end if;
    return query select v_existing_job_id, false, null::text;
    return;
  end if;

  if not v_policy_found
    or not v_policy.enabled
    or v_policy.max_active_per_user is null
    or v_policy.max_active_global is null then
    return query select null::uuid, false, 'VIDEO_GENERATION_DISABLED'::text;
    return;
  end if;

  if not exists (
    select 1
      from public.drama_projects p
     where p.id = p_project_id
       and p.user_id = p_user_id
  ) then
    return query select null::uuid, false, 'PROJECT_NOT_FOUND'::text;
    return;
  end if;

  if not exists (
    select 1
      from public.drama_scenes s
     where s.id = p_scene_id
       and s.project_id = p_project_id
       and s.user_id = p_user_id
  ) then
    return query select null::uuid, false, 'SCENE_NOT_FOUND_IN_PROJECT'::text;
    return;
  end if;

  select count(*)::integer
    into v_user_active
    from public.video_render_jobs j
   where j.user_id = p_user_id
     and j.status in (
       'queued', 'submitting', 'needs_reconciliation', 'provider_processing',
       'downloading', 'validating'
     );

  if v_user_active >= v_policy.max_active_per_user then
    return query select null::uuid, false, 'USER_ACTIVE_LIMIT_REACHED'::text;
    return;
  end if;

  select count(*)::integer
    into v_global_active
    from public.video_render_jobs j
   where j.status in (
     'queued', 'submitting', 'needs_reconciliation', 'provider_processing',
     'downloading', 'validating'
   );

  if v_global_active >= v_policy.max_active_global then
    return query select null::uuid, false, 'GLOBAL_ACTIVE_LIMIT_REACHED'::text;
    return;
  end if;

  insert into public.video_render_jobs (
    user_id, project_id, scene_id, idempotency_key
  )
  values (
    p_user_id, p_project_id, p_scene_id, p_idempotency_key
  )
  returning id into v_new_job_id;

  return query select v_new_job_id, true, null::text;
end;
$$;

revoke all on function public.reserve_video_render_job(uuid, uuid, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.reserve_video_render_job(uuid, uuid, uuid, uuid)
  to service_role;

comment on table public.video_render_job_policy is
  'Server-only video job reservation policy. Disabled and without limits by default.';
comment on function public.reserve_video_render_job(uuid, uuid, uuid, uuid) is
  'Atomically reserves one owner-scoped video job. Callable only by service_role; caller must derive p_user_id from a validated Supabase member session. Does not contact a video provider.';


-- State transitions are server-owned and idempotent. A job in
-- needs_reconciliation remains active until the provider outcome is confirmed.
drop function if exists public.transition_video_render_job(uuid, text, text);

create or replace function public.transition_video_render_job(
  p_job_id uuid,
  p_new_status text,
  p_safe_error_code text default null,
  p_submission_definitely_not_created boolean default false,
  p_provider_task_confirmed_terminal boolean default false
)
returns table (job_id uuid, status text, changed boolean, error_code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_job public.video_render_jobs%rowtype;
  v_allowed boolean := false;
  v_terminal boolean;
begin
  if p_job_id is null
    or p_new_status is null
    or p_new_status not in (
      'submitting', 'needs_reconciliation', 'provider_processing',
      'downloading', 'validating', 'saved', 'failed', 'cancelled', 'expired'
    )
    or (p_safe_error_code is not null
      and p_safe_error_code !~ '^[A-Z0-9_]{1,64}$')
    or p_submission_definitely_not_created is null
    or p_provider_task_confirmed_terminal is null then
    return query select p_job_id, null::text, false, 'INVALID_REQUEST'::text;
    return;
  end if;

  select *
    into v_job
    from public.video_render_jobs
   where id = p_job_id
   for update;

  if not found then
    return query select p_job_id, null::text, false, 'JOB_NOT_FOUND'::text;
    return;
  end if;

  -- Repeating the same transition is safe and does not change timestamps.
  if v_job.status = p_new_status then
    return query select v_job.id, v_job.status, false, null::text;
    return;
  end if;

  v_allowed := case v_job.status
    when 'queued' then p_new_status in ('submitting', 'failed', 'cancelled', 'expired')
    when 'submitting' then p_new_status in ('provider_processing', 'needs_reconciliation', 'failed')
    when 'needs_reconciliation' then p_new_status in ('provider_processing', 'downloading', 'validating', 'failed', 'cancelled')
    when 'provider_processing' then p_new_status in ('downloading', 'needs_reconciliation', 'failed', 'cancelled', 'expired')
    when 'downloading' then p_new_status in ('validating', 'needs_reconciliation', 'failed')
    when 'validating' then p_new_status in ('saved', 'failed')
    else false
  end;

  if not v_allowed then
    return query select v_job.id, v_job.status, false, 'INVALID_STATE_TRANSITION'::text;
    return;
  end if;

  -- A provider-processing state must have a persisted provider task identity.
  if v_job.status = 'submitting'
    and p_new_status = 'provider_processing'
    and nullif(btrim(v_job.provider_task_id), '') is null then
    return query select v_job.id, v_job.status, false, 'PROVIDER_TASK_ID_REQUIRED'::text;
    return;
  end if;

  -- Never release an ambiguous provider submission as failed/cancelled.
  if v_job.status = 'submitting'
    and p_new_status = 'failed'
    and not p_submission_definitely_not_created then
    return query select v_job.id, v_job.status, false, 'SUBMISSION_OUTCOME_UNKNOWN'::text;
    return;
  end if;

  -- Reconciliation and active provider work require explicit confirmation
  -- before a terminal failure/cancellation/expiry can release capacity.
  if v_job.status in ('needs_reconciliation', 'provider_processing')
    and p_new_status in ('failed', 'cancelled', 'expired')
    and not p_provider_task_confirmed_terminal
    and not (v_job.status = 'needs_reconciliation' and p_submission_definitely_not_created) then
    return query select v_job.id, v_job.status, false, 'PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN'::text;
    return;
  end if;

  if p_new_status = 'saved' and (
    nullif(btrim(v_job.output_storage_path), '') is null
    or left(v_job.output_storage_path, length(v_job.user_id::text) + 1) <> (v_job.user_id::text || '/')
    or v_job.output_mime_type not in ('video/mp4', 'video/webm')
    or v_job.output_size_bytes is null
    or v_job.output_duration_seconds is null
  ) then
    return query select v_job.id, v_job.status, false, 'OUTPUT_METADATA_REQUIRED'::text;
    return;
  end if;

  v_terminal := p_new_status in ('saved', 'failed', 'cancelled', 'expired');

  update public.video_render_jobs
     set status = p_new_status,
         safe_error_code = p_safe_error_code,
         updated_at = now(),
         completed_at = case when v_terminal then now() else null end
   where id = p_job_id;

  return query select p_job_id, p_new_status, true, null::text;
end;
$$;

revoke all on function public.transition_video_render_job(uuid, text, text, boolean, boolean)
  from public, anon, authenticated;
grant execute on function public.transition_video_render_job(uuid, text, text, boolean, boolean)
  to service_role;

comment on function public.transition_video_render_job(uuid, text, text, boolean, boolean) is
  'Applies an allowlisted, idempotent server-owned job state transition. Only service_role may execute it. Terminal failure/cancellation/expiry requires explicit provider-outcome confirmation; saved is reachable only after validating.';
)
    or p_submission_definitely_not_created is null
    or p_provider_task_confirmed_terminal is null then
    return query select p_job_id, null::text, false, 'INVALID_REQUEST'::text;
    return;
  end if;

  select *
    into v_job
    from public.video_render_jobs
   where id = p_job_id
   for update;

  if not found then
    return query select p_job_id, null::text, false, 'JOB_NOT_FOUND'::text;
    return;
  end if;

  -- Repeating the same transition is safe and does not change timestamps.
  if v_job.status = p_new_status then
    return query select v_job.id, v_job.status, false, null::text;
    return;
  end if;

  v_allowed := case v_job.status
    when 'queued' then p_new_status in ('submitting', 'failed', 'cancelled', 'expired')
    when 'submitting' then p_new_status in ('provider_processing', 'needs_reconciliation', 'failed')
    when 'needs_reconciliation' then p_new_status in ('provider_processing', 'downloading', 'validating', 'failed', 'cancelled')
    when 'provider_processing' then p_new_status in ('downloading', 'needs_reconciliation', 'failed', 'cancelled', 'expired')
    when 'downloading' then p_new_status in ('validating', 'needs_reconciliation', 'failed')
    when 'validating' then p_new_status in ('saved', 'failed')
    else false
  end;

  if not v_allowed then
    return query select v_job.id, v_job.status, false, 'INVALID_STATE_TRANSITION'::text;
    return;
  end if;

  -- Never release an ambiguous provider submission as failed/cancelled.
  if v_job.status = 'submitting'
    and p_new_status = 'failed'
    and not p_submission_definitely_not_created then
    return query select v_job.id, v_job.status, false, 'SUBMISSION_OUTCOME_UNKNOWN'::text;
    return;
  end if;

  -- Reconciliation and active provider work require explicit confirmation
  -- before a terminal failure/cancellation/expiry can release capacity.
  if v_job.status in ('needs_reconciliation', 'provider_processing')
    and p_new_status in ('failed', 'cancelled', 'expired')
    and not p_provider_task_confirmed_terminal
    and not (v_job.status = 'needs_reconciliation' and p_submission_definitely_not_created) then
    return query select v_job.id, v_job.status, false, 'PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN'::text;
    return;
  end if;

  v_terminal := p_new_status in ('saved', 'failed', 'cancelled', 'expired');

  update public.video_render_jobs
     set status = p_new_status,
         safe_error_code = p_safe_error_code,
         updated_at = now(),
         completed_at = case when v_terminal then now() else null end
   where id = p_job_id;

  return query select p_job_id, p_new_status, true, null::text;
end;
$$;

revoke all on function public.transition_video_render_job(uuid, text, text, boolean, boolean)
  from public, anon, authenticated;
grant execute on function public.transition_video_render_job(uuid, text, text, boolean, boolean)
  to service_role;

comment on function public.transition_video_render_job(uuid, text, text, boolean, boolean) is
  'Applies an allowlisted, idempotent server-owned job state transition. Only service_role may execute it. Terminal failure/cancellation/expiry requires explicit provider-outcome confirmation; saved is reachable only after validating.';
