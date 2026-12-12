-- ShorofLand: private one-to-one chat between student accounts.
-- Run after 20261212_shorofland_student_only.sql.
-- No teacher dashboard, class roster, or monitoring access is created here.

begin;

create table if not exists public.shorof_chat_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.shorof_profiles(id) on delete cascade,
  recipient_id uuid not null references public.shorof_profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint shorof_chat_no_self_message check (sender_id <> recipient_id)
);

create index if not exists shorof_chat_sender_recipient_created_idx
  on public.shorof_chat_messages(sender_id, recipient_id, created_at);
create index if not exists shorof_chat_recipient_sender_created_idx
  on public.shorof_chat_messages(recipient_id, sender_id, created_at);
create index if not exists shorof_chat_unread_idx
  on public.shorof_chat_messages(recipient_id, sender_id) where read_at is null;

alter table public.shorof_chat_messages enable row level security;

drop policy if exists shorof_chat_read_participant on public.shorof_chat_messages;
create policy shorof_chat_read_participant
  on public.shorof_chat_messages for select to authenticated
  using (sender_id = auth.uid() or recipient_id = auth.uid());

drop policy if exists shorof_chat_send_as_self on public.shorof_chat_messages;
create policy shorof_chat_send_as_self
  on public.shorof_chat_messages for insert to authenticated
  with check (sender_id = auth.uid() and recipient_id <> auth.uid());

drop policy if exists shorof_chat_mark_received_read on public.shorof_chat_messages;
create policy shorof_chat_mark_received_read
  on public.shorof_chat_messages for update to authenticated
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

revoke all on public.shorof_chat_messages from anon, public;
grant select, insert on public.shorof_chat_messages to authenticated;
grant update(read_at) on public.shorof_chat_messages to authenticated;

-- Return only public-facing student identity fields needed by the friend list.
-- Email, school, class, learning progress, and other private profile data are never returned.
create or replace function public.shorof_chat_students()
returns table (
  user_id uuid,
  display_name text,
  avatar text,
  avatar_custom jsonb,
  unread_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    coalesce(nullif(btrim(p.full_name), ''), 'Siswa ShorofLand') as display_name,
    coalesce(pr.avatar, 'Zaid') as avatar,
    coalesce(pr.avatar_custom, '{}'::jsonb) as avatar_custom,
    (
      select count(*)
      from public.shorof_chat_messages m
      where m.sender_id = p.id
        and m.recipient_id = auth.uid()
        and m.read_at is null
    ) as unread_count
  from public.shorof_profiles p
  left join public.shorof_student_progress pr on pr.student_id = p.id
  where auth.uid() is not null
    and p.id <> auth.uid()
    and p.role = 'siswa'
  order by lower(coalesce(nullif(btrim(p.full_name), ''), 'Siswa ShorofLand'))
  limit 200;
$$;

revoke all on function public.shorof_chat_students() from public, anon;
grant execute on function public.shorof_chat_students() to authenticated;

-- Enable Supabase Realtime for newly inserted private chat messages.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'shorof_chat_messages'
     ) then
    execute 'alter publication supabase_realtime add table public.shorof_chat_messages';
  end if;
end;
$$;

commit;
