-- GERSA reviewed knowledge record history.
-- PROPOSAL ONLY: do not apply to the live Supabase project without explicit approval.
-- Rows are append-only through the authenticated application role. RLS scopes every
-- read and insert to auth.uid(); no update/delete policies are provided.

create table if not exists public.knowledge_record_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  collection_id text not null check (char_length(collection_id) between 1 and 200),
  claim_id text not null check (char_length(claim_id) between 1 and 400),
  version integer not null check (version between 1 and 1000000),
  status text not null check (
    status in ('verified', 'partially_verified', 'unverified', 'contradicted', 'outdated')
  ),
  record jsonb not null check (
    jsonb_typeof(record) = 'object'
    and record ->> 'status' = status
    and (
      status <> 'verified'
      or (
        record ->> 'reviewed' = 'true'
        and record @? '$.sources[*] ? (@.reviewed == true && @.relation == "supports")'
        and not (record @? '$.sources[*] ? (@.reviewed == true && @.relation == "contradicts")')
      )
    )
  ),
  created_at timestamptz not null default now(),
  constraint knowledge_record_versions_unique
    unique (owner_id, collection_id, claim_id, version)
);

create index if not exists knowledge_record_versions_collection_idx
  on public.knowledge_record_versions (owner_id, collection_id, claim_id, version desc);
create index if not exists knowledge_record_versions_status_idx
  on public.knowledge_record_versions (owner_id, collection_id, status);

alter table public.knowledge_record_versions enable row level security;
grant select, insert on public.knowledge_record_versions to authenticated;
revoke update, delete on public.knowledge_record_versions from anon, authenticated;

create policy "Users can read their own knowledge record versions"
  on public.knowledge_record_versions for select to authenticated
  using (auth.uid() = owner_id);
create policy "Users can insert their own knowledge record versions"
  on public.knowledge_record_versions for insert to authenticated
  with check (auth.uid() = owner_id);

comment on table public.knowledge_record_versions is
  'Append-only, user-owned history of reviewed GERSA knowledge records. Apply only after explicit approval.';
