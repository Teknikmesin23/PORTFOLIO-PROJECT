-- Additive private chat migration. Apply only after reviewing this file.
-- The existing verified owner and moderator roster remain the authority.
-- No direct writes, deletes, updates, or anonymous access are granted.

create schema if not exists private_moderator_chat_internal;
revoke all on schema private_moderator_chat_internal from public, anon, authenticated;
grant usage on schema private_moderator_chat_internal to authenticated;

-- A deleted and re-created moderator assignment gets a different room.
-- Normal display-name/profile/password updates do not rotate the room.
alter table public.comment_moderators
  add column if not exists private_chat_room_id uuid not null default gen_random_uuid();

create unique index if not exists comment_moderators_private_chat_room_uniq
  on public.comment_moderators (private_chat_room_id);

-- No FK/cascade on the roster: revoking access must not create WAL DELETE
-- events (Supabase Postgres Changes cannot check RLS on DELETE).
create table if not exists public.private_moderator_chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  owner_id uuid not null,
  sender_role text not null check (sender_role in ('owner', 'moderator')),
  body text not null check (
    char_length(body) between 1 and 2000 and body ~ '[^[:space:]]'
  ),
  created_at timestamptz not null default clock_timestamp()
);
create index if not exists private_moderator_chat_room_order_idx
  on public.private_moderator_chat_messages (room_id, owner_id, created_at desc, id desc);

alter table public.private_moderator_chat_messages enable row level security;
revoke all on table public.private_moderator_chat_messages from public, anon, authenticated, service_role;
grant select on table public.private_moderator_chat_messages to authenticated;

-- Private helper: returns data only for one current verified participant.
-- Count both tables, not just rows visible to the calling principal. Any
-- ambiguous owner or moderator configuration fails closed.
create or replace function private_moderator_chat_internal.current_assignment()
returns table (room_id uuid, owner_id uuid, moderator_id uuid, viewer_role text)
language sql
stable
security definer
set search_path = ''
as $function$
  select m.private_chat_room_id, a.user_id, m.user_id,
         case when a.user_id = auth.uid() then 'owner' else 'moderator' end
  from public.admin_users a
  cross join public.comment_moderators m
  join auth.users u on u.id = m.user_id
  where auth.uid() is not null
    and coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'true'
    and auth.uid() in (a.user_id, m.user_id)
    and a.user_id <> m.user_id
    and u.email_confirmed_at is not null
    and (u.banned_until is null or u.banned_until <= statement_timestamp())
    and (select count(*) from public.admin_users) = 1
    and (select count(*) from public.comment_moderators) = 1;
$function$;
revoke all on function private_moderator_chat_internal.current_assignment()
  from public, anon, authenticated;

-- An authenticated API caller may run this policy helper, but it only
-- returns the caller's own active room and owner binding, never other rooms.
create or replace function private_moderator_chat_internal.read_scope()
returns table (room_id uuid, owner_id uuid)
language sql
stable
security definer
set search_path = ''
as $function$
  select s.room_id, s.owner_id from private_moderator_chat_internal.current_assignment() as s;
$function$;
revoke all on function private_moderator_chat_internal.read_scope() from public, anon, authenticated;
grant execute on function private_moderator_chat_internal.read_scope() to authenticated;

-- RLS is evaluated again on each SELECT, including Realtime INSERT delivery.
-- Neither owner nor replacement moderator sees a previous assignment's room.
drop policy if exists current_private_moderator_chat_read on public.private_moderator_chat_messages;
create policy current_private_moderator_chat_read on public.private_moderator_chat_messages
  for select to authenticated
  using (exists (
    select 1
    from private_moderator_chat_internal.read_scope() as s
    where s.room_id = private_moderator_chat_messages.room_id
      and s.owner_id = private_moderator_chat_messages.owner_id
  ));
-- Public RPC entry points are callable only with an authenticated role,
-- and current_assignment still authorizes the exact two identities.
create or replace function public.private_moderator_chat_state()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(
    (select jsonb_build_object('ready', true, 'room_id', room_id, 'role', viewer_role)
     from private_moderator_chat_internal.current_assignment()),
    '{"ready":false,"room_id":null,"role":null}'::jsonb
  );
$function$;
revoke all on function public.private_moderator_chat_state() from public, anon, authenticated;
grant execute on function public.private_moderator_chat_state() to authenticated;

create or replace function public.private_moderator_chat_send(p_room_id uuid, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  scope record;
  clean_body text;
  sent_row public.private_moderator_chat_messages;
begin
  -- Lock the exact current roster/owner rows so revocation cannot slip
  -- between a successful authorization check and the INSERT.
  select a.room_id, a.owner_id, a.viewer_role into scope
  from private_moderator_chat_internal.current_assignment() a
  join public.admin_users o on o.user_id = a.owner_id
  join public.comment_moderators m
    on m.user_id = a.moderator_id and m.private_chat_room_id = a.room_id
  join auth.users u on u.id = m.user_id
  where a.room_id = p_room_id
    and u.email_confirmed_at is not null
    and (u.banned_until is null or u.banned_until <= statement_timestamp())
  for share of o, m, u;

  if not found then
    raise exception 'Private chat is unavailable for this account or room' using errcode = '42501';
  end if;
  if p_body is null or char_length(p_body) > 2000 then
    raise exception 'A chat message must be 1 to 2000 characters' using errcode = '22023';
  end if;
  clean_body := regexp_replace(p_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  if char_length(clean_body) < 1 then
    raise exception 'A chat message must not be blank' using errcode = '22023';
  end if;

  insert into public.private_moderator_chat_messages (room_id, owner_id, sender_role, body)
    values (scope.room_id, scope.owner_id, scope.viewer_role, clean_body)
    returning * into sent_row;

  return jsonb_build_object(
    'id', sent_row.id, 'room_id', sent_row.room_id,
    'sender_role', sent_row.sender_role, 'body', sent_row.body, 'created_at', sent_row.created_at
  );
end;
$function$;
revoke all on function public.private_moderator_chat_send(uuid, text) from public, anon, authenticated;
grant execute on function public.private_moderator_chat_send(uuid, text) to authenticated;

-- No message UPDATE/DELETE grant, cascade, or API capability. Do not add
-- administrative deletion while this table is in Postgres Changes publication:
-- DELETE authorization is not checked by Supabase Realtime.
do $publication$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public'
        and tablename = 'private_moderator_chat_messages'
    )
  then
    alter publication supabase_realtime add table public.private_moderator_chat_messages;
  end if;
end;
$publication$;
