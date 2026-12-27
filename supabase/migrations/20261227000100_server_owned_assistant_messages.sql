-- Restrict browser-created chat history to member-authored turns.
-- Assistant messages are persisted only by authenticated Pages Functions using
-- the Supabase service-role key. Never expose that key to the browser.
drop policy if exists "Members can create their own AI messages" on public.ai_messages;

create policy "Members can create their own user messages"
  on public.ai_messages for insert
  with check (
    auth.uid() = user_id
    and role = 'user'
    and exists (
      select 1
      from public.ai_conversations c
      where c.id = conversation_id
        and c.user_id = auth.uid()
    )
  );

-- No member-facing feature requires direct UPDATE access to message rows.
-- This prevents members from changing role/content/provider after insertion.
revoke update on table public.ai_messages from PUBLIC, anon, authenticated;
