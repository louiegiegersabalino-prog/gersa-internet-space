-- Disposable PostgreSQL fixture for GERSA video job migration integration tests.
-- Never point this test harness at a production database.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end
$$;

create schema if not exists auth;
create or replace function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
create table if not exists auth.users (id uuid primary key);

create table if not exists public.drama_projects (
  id uuid primary key,
  user_id uuid not null references auth.users(id),
  unique (id, user_id)
);
create table if not exists public.drama_scenes (
  id uuid primary key,
  project_id uuid not null,
  user_id uuid not null references auth.users(id),
  unique (id, user_id)
);

grant usage on schema public to service_role;
grant usage on schema auth to authenticated, service_role;

insert into auth.users(id) values
 ('11111111-1111-4111-8111-111111111111'),
 ('55555555-5555-4555-8555-555555555555')
on conflict do nothing;
insert into public.drama_projects(id,user_id) values
 ('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111'),
 ('66666666-6666-4666-8666-666666666666','55555555-5555-4555-8555-555555555555')
on conflict do nothing;
insert into public.drama_scenes(id,project_id,user_id) values
 ('33333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111'),
 ('44444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111'),
 ('77777777-7777-4777-8777-777777777777','66666666-6666-4666-8666-666666666666','55555555-5555-4555-8555-555555555555')
on conflict do nothing;
