-- Persist private generated-image references alongside chat messages.
-- Existing text-only messages remain valid and unchanged.
alter table public.ai_messages
  add column if not exists attachment_path text,
  add column if not exists attachment_mime_type text,
  add column if not exists model text;

comment on column public.ai_messages.attachment_path is
  'Private Supabase Storage object path for an optional chat attachment; never store a public URL here.';
comment on column public.ai_messages.attachment_mime_type is
  'MIME type for the optional chat attachment.';
comment on column public.ai_messages.model is
  'Generation model label for the optional attachment.';
