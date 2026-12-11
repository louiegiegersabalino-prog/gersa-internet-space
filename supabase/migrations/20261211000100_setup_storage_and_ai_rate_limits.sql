-- Private per-member file storage.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'gersa-personal-storage',
  'gersa-personal-storage',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members read their own GERSA files" on storage.objects;
create policy "Members read their own GERSA files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'gersa-personal-storage'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Members upload their own GERSA files" on storage.objects;
create policy "Members upload their own GERSA files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'gersa-personal-storage'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Members update their own GERSA files" on storage.objects;
create policy "Members update their own GERSA files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'gersa-personal-storage'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'gersa-personal-storage'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Members delete their own GERSA files" on storage.objects;
create policy "Members delete their own GERSA files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'gersa-personal-storage'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

-- Fixed-window, per-account quotas for billable AI endpoints.
create table if not exists public.ai_usage_windows (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('chat', 'image', 'drama')),
  window_start timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (user_id, action, window_start)
);

alter table public.ai_usage_windows enable row level security;
revoke all on table public.ai_usage_windows from public, anon, authenticated;

create or replace function public.consume_ai_usage_limit(p_action text)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_now timestamptz := clock_timestamp();
  v_window_seconds integer;
  v_max_requests integer;
  v_window_start timestamptz;
  v_request_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  case p_action
    when 'chat' then
      v_window_seconds := 3600;
      v_max_requests := 30;
    when 'image' then
      v_window_seconds := 3600;
      v_max_requests := 5;
    when 'drama' then
      v_window_seconds := 3600;
      v_max_requests := 3;
    else
      raise exception 'Unsupported AI action';
  end case;

  v_window_start := to_timestamp(
    floor(extract(epoch from v_now) / v_window_seconds) * v_window_seconds
  );

  delete from public.ai_usage_windows
  where user_id = v_user_id
    and action = p_action
    and window_start < v_window_start - interval '1 day';

  insert into public.ai_usage_windows (user_id, action, window_start, request_count)
  values (v_user_id, p_action, v_window_start, 1)
  on conflict (user_id, action, window_start)
  do update set request_count = public.ai_usage_windows.request_count + 1
  returning request_count into v_request_count;

  return query
  select
    v_request_count <= v_max_requests,
    greatest(
      1,
      ceil(extract(epoch from (
        v_window_start + make_interval(secs => v_window_seconds) - v_now
      )))::integer
    );
end;
$$;

revoke all on function public.consume_ai_usage_limit(text) from public, anon;
grant execute on function public.consume_ai_usage_limit(text) to authenticated;
