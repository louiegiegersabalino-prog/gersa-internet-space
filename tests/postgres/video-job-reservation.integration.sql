\set ON_ERROR_STOP on

-- The dormant default must reject reservations.
do $$
declare r record;
begin
  select * into r from public.reserve_video_render_job(
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  );
  if r.error_code <> 'VIDEO_GENERATION_DISABLED' then
    raise exception 'Expected disabled policy, got %', r.error_code;
  end if;
end
$$;

update public.video_render_job_policy
   set enabled = true, max_active_per_user = 2, max_active_global = 2
 where singleton = true;

-- A repeated key returns the original job and does not create a duplicate.
do $$
declare first_result record; replay_result record;
begin
  select * into first_result from public.reserve_video_render_job(
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  );
  select * into replay_result from public.reserve_video_render_job(
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  );
  if not first_result.created or replay_result.created
     or first_result.job_id <> replay_result.job_id then
    raise exception 'Idempotent replay failed';
  end if;
  if (select count(*) from public.video_render_jobs) <> 1 then
    raise exception 'Duplicate job created on replay';
  end if;
end
$$;

-- A key cannot be reused for a different scene.
do $$
declare r record;
begin
  select * into r from public.reserve_video_render_job(
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '44444444-4444-4444-8444-444444444444',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
  );
  if r.error_code <> 'IDEMPOTENCY_KEY_REUSED' then
    raise exception 'Expected idempotency key reuse rejection, got %', r.error_code;
  end if;
end
$$;

-- Scene must belong to the specified project and user.
do $$
declare r record;
begin
  select * into r from public.reserve_video_render_job(
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '99999999-9999-4999-8999-999999999999',
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
  );
  if r.error_code <> 'SCENE_NOT_FOUND_IN_PROJECT' then
    raise exception 'Expected scene ownership rejection, got %', r.error_code;
  end if;
end
$$;

-- State transition is row-locked, allowlisted, and idempotent.
do $$
declare job_id uuid; first_result record; replay_result record; invalid_result record;
begin
  select id into job_id from public.video_render_jobs limit 1;
  select * into first_result from public.transition_video_render_job(v_second_job_id, 'submitting', null);
  select * into replay_result from public.transition_video_render_job(v_second_job_id, 'submitting', null);
  select * into invalid_result from public.transition_video_render_job(job_id, 'saved', null);
  if not first_result.changed or replay_result.changed
     or invalid_result.error_code <> 'INVALID_STATE_TRANSITION' then
    raise exception 'State transition contract failed';
  end if;

  select * into invalid_result from public.transition_video_render_job(job_id, 'failed', null);
  if invalid_result.error_code <> 'SUBMISSION_OUTCOME_UNKNOWN' then
    raise exception 'Ambiguous submission was incorrectly marked failed';
  end if;

  select * into first_result from public.transition_video_render_job(job_id, 'failed', null, true, false);
  if not first_result.changed or first_result.status <> 'failed' then
    raise exception 'Confirmed non-submission could not be marked failed';
  end if;
end
$$;


-- Members may read only through the owner-scoped RLS policy; they cannot write.
do $$
begin
  if not has_table_privilege('authenticated', 'public.video_render_jobs', 'SELECT')
     or has_table_privilege('authenticated', 'public.video_render_jobs', 'INSERT')
     or has_table_privilege('authenticated', 'public.video_render_jobs', 'UPDATE')
     or has_table_privilege('authenticated', 'public.video_render_jobs', 'DELETE')
     or has_table_privilege('anon', 'public.video_render_jobs', 'SELECT') then
    raise exception 'Unexpected video_render_jobs table privileges';
  end if;
end
$$;

-- Browser roles must not execute the server-only RPCs.
do $$
begin
  if has_function_privilege('anon', 'public.reserve_video_render_job(uuid,uuid,uuid,uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.reserve_video_render_job(uuid,uuid,uuid,uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'public.transition_video_render_job(uuid,text,text,boolean,boolean)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.transition_video_render_job(uuid,text,text,boolean,boolean)', 'EXECUTE') then
    raise exception 'Browser role unexpectedly has RPC execute privilege';
  end if;
  if not has_function_privilege('service_role', 'public.reserve_video_render_job(uuid,uuid,uuid,uuid)', 'EXECUTE')
     or not has_function_privilege('service_role', 'public.transition_video_render_job(uuid,text,text,boolean,boolean)', 'EXECUTE') then
    raise exception 'service_role is missing RPC execute privilege';
  end if;
end
$$;


-- Provider work cannot be marked terminal without an explicit confirmation.
do $$
declare v_second_job_id uuid; r record;
begin
  -- Create a second job for a provider-processing transition.
  select reservation.job_id into v_second_job_id from public.reserve_video_render_job(
    '55555555-5555-4555-8555-555555555555',
    '66666666-6666-4666-8666-666666666666',
    '77777777-7777-4777-8777-777777777777',
    'ffffffff-ffff-4fff-8fff-ffffffffffff'
  ) as reservation;
  select * into r from public.transition_video_render_job(v_second_job_id, 'submitting', null);
  select * into r from public.transition_video_render_job(v_second_job_id, 'provider_processing', null);
  if r.error_code <> 'PROVIDER_TASK_ID_REQUIRED' then
    raise exception 'Provider processing was allowed without a task ID';
  end if;
  update public.video_render_jobs set provider_task_id = 'provider-task-confirmation-test' where id = v_second_job_id;
  select * into r from public.transition_video_render_job(v_second_job_id, 'provider_processing', null);
  select * into r from public.transition_video_render_job(v_second_job_id, 'expired', null);
  if r.error_code <> 'PROVIDER_TASK_STILL_ACTIVE_OR_UNKNOWN' then
    raise exception 'Unconfirmed provider task was incorrectly expired';
  end if;
  select * into r from public.transition_video_render_job(v_second_job_id, 'expired', null, false, true);
  if not r.changed or r.status <> 'expired' then
    raise exception 'Confirmed terminal provider task could not be expired';
  end if;
end
$$;


-- A job cannot become saved until validated private output metadata is present.
do $$
declare v_saved_job_id uuid; r record;
begin
  select reservation.job_id into v_saved_job_id from public.reserve_video_render_job(
    '55555555-5555-4555-8555-555555555555',
    '66666666-6666-4666-8666-666666666666',
    '77777777-7777-4777-8777-777777777777',
    'abababab-abab-4bab-8bab-abababababab'
  ) as reservation;
  select * into r from public.transition_video_render_job(v_saved_job_id, 'submitting', null);
  update public.video_render_jobs set provider_task_id = 'provider-task-save-test' where id = v_saved_job_id;
  select * into r from public.transition_video_render_job(v_saved_job_id, 'provider_processing', null);
  select * into r from public.transition_video_render_job(v_saved_job_id, 'downloading', null);
  select * into r from public.transition_video_render_job(v_saved_job_id, 'validating', null);
  select * into r from public.transition_video_render_job(v_saved_job_id, 'saved', null);
  if r.error_code <> 'OUTPUT_METADATA_REQUIRED' then
    raise exception 'Video job was saved without output metadata';
  end if;
  update public.video_render_jobs
     set output_storage_path = '55555555-5555-4555-8555-555555555555/Videos/test-output.mp4',
         output_mime_type = 'video/mp4',
         output_size_bytes = 1024,
         output_duration_seconds = 4
   where id = v_saved_job_id;
  select * into r from public.transition_video_render_job(v_saved_job_id, 'saved', null);
  if not r.changed or r.status <> 'saved' then
    raise exception 'Validated private video output could not be marked saved';
  end if;
end
$$;
