-- GERSA AI persistent conversation history.
-- Apply this migration in the Supabase SQL Editor.
-- Row Level Security ensures members can only access their own conversations and messages.

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  provider text,
  created_at timestamptz not null default now()
);

create index if not exists ai_conversations_user_updated_idx
  on public.ai_conversations (user_id, updated_at desc);

create index if not exists ai_messages_conversation_created_idx
  on public.ai_messages (conversation_id, created_at asc);

create index if not exists ai_messages_user_idx
  on public.ai_messages (user_id);

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

drop policy if exists "Members can view their own AI conversations" on public.ai_conversations;
create policy "Members can view their own AI conversations"
  on public.ai_conversations for select
  using (auth.uid() = user_id);

drop policy if exists "Members can create their own AI conversations" on public.ai_conversations;
create policy "Members can create their own AI conversations"
  on public.ai_conversations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Members can update their own AI conversations" on public.ai_conversations;
create policy "Members can update their own AI conversations"
  on public.ai_conversations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Members can delete their own AI conversations" on public.ai_conversations;
create policy "Members can delete their own AI conversations"
  on public.ai_conversations for delete
  using (auth.uid() = user_id);

drop policy if exists "Members can view their own AI messages" on public.ai_messages;
create policy "Members can view their own AI messages"
  on public.ai_messages for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "Members can create their own AI messages" on public.ai_messages;
create policy "Members can create their own AI messages"
  on public.ai_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "Members can delete their own AI messages" on public.ai_messages;
create policy "Members can delete their own AI messages"
  on public.ai_messages for delete
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );
