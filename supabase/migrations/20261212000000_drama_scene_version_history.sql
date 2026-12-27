-- Atomic, owner-scoped scene revision snapshots for the Drama Creator.
-- Apply after 20261210000100_create_drama_creator_foundation.sql.

-- Keep revision history append-only for authenticated clients: members may
-- read their own snapshots. Only the owner-checked SECURITY DEFINER RPC can
-- create a snapshot; clients cannot forge, rewrite, or delete revisions.
drop policy if exists "Members manage their own drama scene versions" on public.drama_scene_versions;
drop policy if exists "Members read their own drama scene versions" on public.drama_scene_versions;
drop policy if exists "Members insert their own drama scene versions" on public.drama_scene_versions;

create policy "Members read their own drama scene versions"
  on public.drama_scene_versions for select to authenticated
  using (auth.uid() = user_id);

-- Revisions are append-only: authenticated members may read their own history,
-- but cannot insert, update, or delete snapshots directly. The SECURITY DEFINER
-- revision RPC is the only writer.
revoke all on table public.drama_scene_versions from public, anon, authenticated;
grant select on table public.drama_scene_versions to authenticated;

-- Once this migration is installed, scene updates must use the owner-checked
-- revision RPC. Keep read/insert/delete behavior for the member's own scenes,
-- but remove the broad ALL policy and deny direct UPDATE at the SQL privilege
-- and RLS layers. Before this migration is applied, the legacy editor fallback
-- remains available; after application, the RPC is the only update path.
drop policy if exists "Members manage their own drama scenes" on public.drama_scenes;
drop policy if exists "Members read their own drama scenes" on public.drama_scenes;
drop policy if exists "Members insert their own drama scenes" on public.drama_scenes;
drop policy if exists "Members delete their own drama scenes" on public.drama_scenes;

create policy "Members read their own drama scenes"
  on public.drama_scenes for select to authenticated
  using (auth.uid() = user_id);

create policy "Members insert their own drama scenes"
  on public.drama_scenes for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Members delete their own drama scenes"
  on public.drama_scenes for delete to authenticated
  using (auth.uid() = user_id);

revoke update on table public.drama_scenes from public, anon, authenticated;

create or replace function public.save_drama_scene_revision(
  p_scene_id uuid,
  p_project_id uuid,
  p_expected_version integer,
  p_payload jsonb,
  p_change_summary text default null
)
returns public.drama_scenes
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_scene public.drama_scenes;
  v_updated public.drama_scenes;
  v_field text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  if p_expected_version is null or p_expected_version < 1 then
    raise exception 'A valid expected scene version is required.' using errcode = '22023';
  end if;

  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'Scene update must be a JSON object.' using errcode = '22023';
  end if;

  if (p_payload - array[
    'title', 'purpose', 'location', 'time_of_day', 'duration_seconds',
    'action', 'dialogue', 'positive_prompt', 'negative_prompt'
  ]) <> '{}'::jsonb then
    raise exception 'Scene update contains unsupported fields.' using errcode = '22023';
  end if;

  foreach v_field in array array[
    'title', 'purpose', 'location', 'time_of_day', 'action',
    'positive_prompt', 'negative_prompt'
  ] loop
    if p_payload ? v_field and jsonb_typeof(p_payload->v_field) <> 'string' then
      raise exception 'Scene text fields must be strings.' using errcode = '22023';
    end if;
  end loop;

  if p_payload ? 'title' and length(btrim(p_payload->>'title')) = 0 then
    raise exception 'Scene title cannot be empty.' using errcode = '22023';
  end if;

  if p_payload ? 'dialogue' then
    if jsonb_typeof(p_payload->'dialogue') <> 'array' then
      raise exception 'Dialogue must be a JSON array.' using errcode = '22023';
    end if;
    if exists (
      select 1
        from jsonb_array_elements(p_payload->'dialogue') as entries(value)
       where jsonb_typeof(entries.value) <> 'object'
          or jsonb_typeof(entries.value->'speaker') is distinct from 'string'
          or jsonb_typeof(entries.value->'line') is distinct from 'string'
    ) then
      raise exception 'Each dialogue item must contain string speaker and line fields.' using errcode = '22023';
    end if;
  end if;

  if p_payload ? 'duration_seconds' then
    if p_payload->'duration_seconds' <> 'null'::jsonb then
      if jsonb_typeof(p_payload->'duration_seconds') <> 'number' then
        raise exception 'Duration must be a positive whole number or null.' using errcode = '22023';
      end if;
      if (p_payload->>'duration_seconds')::numeric < 1
        or trunc((p_payload->>'duration_seconds')::numeric) <> (p_payload->>'duration_seconds')::numeric then
        raise exception 'Duration must be a positive whole number or null.' using errcode = '22023';
      end if;
    end if;
  end if;

  if p_change_summary is not null and length(p_change_summary) > 300 then
    raise exception 'Change summary must be 300 characters or fewer.' using errcode = '22023';
  end if;

  select *
    into v_scene
    from public.drama_scenes
   where id = p_scene_id
     and project_id = p_project_id
     and user_id = auth.uid()
   for update;

  if not found then
    raise exception 'Scene not found or access denied.' using errcode = 'P0002';
  end if;

  if v_scene.version <> p_expected_version then
    raise exception 'This scene changed since it was opened. Reload it before saving.' using errcode = '40001';
  end if;

  insert into public.drama_scene_versions (
    scene_id,
    user_id,
    version_number,
    script_snapshot,
    prompt_snapshot,
    image_storage_path,
    change_summary
  ) values (
    v_scene.id,
    v_scene.user_id,
    v_scene.version,
    jsonb_build_object(
      'scene_number', v_scene.scene_number,
      'title', v_scene.title,
      'purpose', v_scene.purpose,
      'location', v_scene.location,
      'time_of_day', v_scene.time_of_day,
      'duration_seconds', v_scene.duration_seconds,
      'action', v_scene.action,
      'dialogue', v_scene.dialogue,
      'positive_prompt', v_scene.positive_prompt,
      'negative_prompt', v_scene.negative_prompt,
      'metadata', v_scene.metadata
    ),
    v_scene.positive_prompt,
    v_scene.image_storage_path,
    nullif(btrim(p_change_summary), '')
  );

  update public.drama_scenes
     set title = case when p_payload ? 'title' then p_payload->>'title' else title end,
         purpose = case when p_payload ? 'purpose' then p_payload->>'purpose' else purpose end,
         location = case when p_payload ? 'location' then p_payload->>'location' else location end,
         time_of_day = case when p_payload ? 'time_of_day' then p_payload->>'time_of_day' else time_of_day end,
         duration_seconds = case
           when p_payload ? 'duration_seconds' and p_payload->'duration_seconds' = 'null'::jsonb then null
           when p_payload ? 'duration_seconds' then (p_payload->>'duration_seconds')::integer
           else duration_seconds
         end,
         action = case when p_payload ? 'action' then p_payload->>'action' else action end,
         dialogue = case when p_payload ? 'dialogue' then p_payload->'dialogue' else dialogue end,
         positive_prompt = case when p_payload ? 'positive_prompt' then p_payload->>'positive_prompt' else positive_prompt end,
         negative_prompt = case when p_payload ? 'negative_prompt' then p_payload->>'negative_prompt' else negative_prompt end,
         version = version + 1,
         updated_at = now()
   where id = v_scene.id
     and project_id = v_scene.project_id
     and user_id = auth.uid()
  returning * into v_updated;

  if not found then
    raise exception 'Scene could not be updated.' using errcode = 'P0002';
  end if;

  return v_updated;
end;
$$;

revoke all on function public.save_drama_scene_revision(uuid, uuid, integer, jsonb, text) from public;
grant execute on function public.save_drama_scene_revision(uuid, uuid, integer, jsonb, text) to authenticated;

comment on function public.save_drama_scene_revision(uuid, uuid, integer, jsonb, text)
  is 'Atomically snapshots the previous owner-scoped scene revision and applies an optimistic-lock update.';
