-- GERSA AI Drama Creator: persistent project and production data foundation.
-- Apply this migration in Supabase SQL Editor after reviewing the matching pull request.
-- All records are private to their owning authenticated member.

create table if not exists public.drama_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Drama',
  premise text,
  genre text,
  language text not null default 'English',
  visual_style text,
  status text not null default 'draft'
    check (status in ('draft', 'planning', 'generating', 'completed', 'archived')),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.drama_episodes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  user_id uuid not null,
  episode_number integer not null check (episode_number > 0),
  title text not null default 'Untitled Episode',
  synopsis text,
  status text not null default 'draft'
    check (status in ('draft', 'planning', 'generating', 'completed', 'failed')),
  order_index integer not null default 0,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id, user_id),
  unique (project_id, episode_number, user_id),
  foreign key (project_id, user_id)
    references public.drama_projects(id, user_id) on delete cascade
);

create table if not exists public.drama_characters (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  user_id uuid not null,
  character_key text not null,
  name text not null,
  age_range text,
  personality text,
  visual_description text,
  reference_image_path text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (project_id, character_key, user_id),
  foreign key (project_id, user_id)
    references public.drama_projects(id, user_id) on delete cascade
);

create table if not exists public.drama_scenes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  episode_id uuid not null,
  user_id uuid not null,
  scene_number integer not null check (scene_number > 0),
  title text not null default 'Untitled Scene',
  purpose text,
  location text,
  time_of_day text,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  action text,
  dialogue jsonb not null default '[]'::jsonb
    check (jsonb_typeof(dialogue) = 'array'),
  positive_prompt text,
  negative_prompt text,
  image_storage_path text,
  generation_status text not null default 'draft'
    check (generation_status in ('draft', 'queued', 'generating', 'generated', 'failed', 'skipped')),
  version integer not null default 1 check (version > 0),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (episode_id, scene_number, user_id),
  foreign key (project_id, user_id)
    references public.drama_projects(id, user_id) on delete cascade,
  foreign key (episode_id, project_id, user_id)
    references public.drama_episodes(id, project_id, user_id) on delete cascade
);

create table if not exists public.drama_scene_versions (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null,
  user_id uuid not null,
  version_number integer not null check (version_number > 0),
  script_snapshot jsonb not null default '{}'::jsonb
    check (jsonb_typeof(script_snapshot) = 'object'),
  prompt_snapshot text,
  image_storage_path text,
  change_summary text,
  created_at timestamptz not null default now(),
  unique (scene_id, version_number, user_id),
  foreign key (scene_id, user_id)
    references public.drama_scenes(id, user_id) on delete cascade
);

create index if not exists drama_projects_user_updated_idx
  on public.drama_projects(user_id, updated_at desc);
create index if not exists drama_episodes_project_order_idx
  on public.drama_episodes(project_id, user_id, order_index, episode_number);
create index if not exists drama_characters_project_idx
  on public.drama_characters(project_id, user_id);
create index if not exists drama_scenes_episode_order_idx
  on public.drama_scenes(episode_id, user_id, scene_number);
create index if not exists drama_scene_versions_scene_idx
  on public.drama_scene_versions(scene_id, user_id, version_number desc);

-- Keep updated_at current when a project, episode, character, or scene changes.
create or replace function public.set_drama_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists drama_projects_set_updated_at on public.drama_projects;
create trigger drama_projects_set_updated_at
  before update on public.drama_projects
  for each row execute function public.set_drama_updated_at();

drop trigger if exists drama_episodes_set_updated_at on public.drama_episodes;
create trigger drama_episodes_set_updated_at
  before update on public.drama_episodes
  for each row execute function public.set_drama_updated_at();

drop trigger if exists drama_characters_set_updated_at on public.drama_characters;
create trigger drama_characters_set_updated_at
  before update on public.drama_characters
  for each row execute function public.set_drama_updated_at();

drop trigger if exists drama_scenes_set_updated_at on public.drama_scenes;
create trigger drama_scenes_set_updated_at
  before update on public.drama_scenes
  for each row execute function public.set_drama_updated_at();

alter table public.drama_projects enable row level security;
alter table public.drama_episodes enable row level security;
alter table public.drama_characters enable row level security;
alter table public.drama_scenes enable row level security;
alter table public.drama_scene_versions enable row level security;

drop policy if exists "Members manage their own drama projects" on public.drama_projects;
create policy "Members manage their own drama projects"
  on public.drama_projects for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Members manage their own drama episodes" on public.drama_episodes;
create policy "Members manage their own drama episodes"
  on public.drama_episodes for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.drama_projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Members manage their own drama characters" on public.drama_characters;
create policy "Members manage their own drama characters"
  on public.drama_characters for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.drama_projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Members manage their own drama scenes" on public.drama_scenes;
create policy "Members manage their own drama scenes"
  on public.drama_scenes for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.drama_projects p
      where p.id = project_id and p.user_id = auth.uid()
    )
    and exists (
      select 1 from public.drama_episodes e
      where e.id = episode_id
        and e.project_id = project_id
        and e.user_id = auth.uid()
    )
  );

drop policy if exists "Members manage their own drama scene versions" on public.drama_scene_versions;
create policy "Members manage their own drama scene versions"
  on public.drama_scene_versions for all to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.drama_scenes s
      where s.id = scene_id and s.user_id = auth.uid()
    )
  );

comment on table public.drama_projects is 'Member-owned AI drama projects.';
comment on table public.drama_episodes is 'Episodes belonging to a member-owned drama project.';
comment on table public.drama_characters is 'Reusable character profiles and visual continuity data per drama project.';
comment on table public.drama_scenes is 'Scene scripts, dialogue, image prompts, and generation state.';
comment on table public.drama_scene_versions is 'Version snapshots for scene revisions and regeneration history.';
