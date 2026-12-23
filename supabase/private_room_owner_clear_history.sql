-- Existing Storage SDK resolves object metadata before authenticated downloads.
alter policy studio_room_media_download on storage.objects using (
 bucket_id='studio-private-room-media'
 and storage.allow_any_operation(array['storage.object.get_authenticated','object.get_authenticated_info'])
 and private_moderator_chat_internal.media_read_allowed(name)
);
-- Owner-only private room history clear: redact all content and queue attachment purges.
-- No actual history is cleared by applying this migration.
alter table public.private_moderator_chat_messages add column if not exists cleared_at timestamptz;
create table if not exists private_moderator_chat_internal.media_purge_queue(
 path text primary key, room_id uuid not null, owner_id uuid not null, queued_at timestamptz not null default clock_timestamp()
);
alter table private_moderator_chat_internal.media_purge_queue enable row level security;
revoke all on table private_moderator_chat_internal.media_purge_queue from public,anon,authenticated;

alter policy current_private_moderator_chat_read on public.private_moderator_chat_messages using (
 cleared_at is null and exists(select 1 from private_moderator_chat_internal.read_scope() s
 where s.room_id=private_moderator_chat_messages.room_id and s.owner_id=private_moderator_chat_messages.owner_id)
);
create or replace function private_moderator_chat_internal.media_read_allowed(p_path text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private_moderator_chat_internal.current_assignment() a
  join public.private_moderator_chat_messages m on m.room_id=a.room_id and m.owner_id=a.owner_id
  where m.attachment_path=p_path and m.cleared_at is null)
$$;
revoke all on function private_moderator_chat_internal.media_read_allowed(text) from public,anon,authenticated;
grant execute on function private_moderator_chat_internal.media_read_allowed(text) to authenticated;

create or replace function private_moderator_chat_internal.media_purge_allowed(p_path text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private_moderator_chat_internal.current_assignment() a
  join private_moderator_chat_internal.media_purge_queue q on q.room_id=a.room_id and q.owner_id=a.owner_id
  where a.viewer_role='owner' and q.path=p_path)
$$;
revoke all on function private_moderator_chat_internal.media_purge_allowed(text) from public,anon,authenticated;
grant execute on function private_moderator_chat_internal.media_purge_allowed(text) to authenticated;

-- Metadata lookup required before authenticated download; delete is only
-- available to the active owner for already-queued, redacted attachments.
alter policy studio_room_media_download on storage.objects using (
 bucket_id='studio-private-room-media' and (
  (storage.allow_any_operation(array['storage.object.get_authenticated','object.get_authenticated_info']) and private_moderator_chat_internal.media_read_allowed(name))
  or (storage.allow_only_operation('storage.object.delete_many') and private_moderator_chat_internal.media_purge_allowed(name))
 )
);
create policy studio_room_media_owner_purge on storage.objects for delete to authenticated using (
 bucket_id='studio-private-room-media' and storage.allow_only_operation('storage.object.delete_many')
 and private_moderator_chat_internal.media_purge_allowed(name)
);

-- A content-free insert event tells the other active participant to reload.
create table if not exists public.private_moderator_chat_room_events(
 id uuid primary key default gen_random_uuid(),room_id uuid not null,owner_id uuid not null,
 event_type text not null check(event_type='history_cleared'),created_at timestamptz not null default clock_timestamp()
);
alter table public.private_moderator_chat_room_events enable row level security;
revoke all on public.private_moderator_chat_room_events from public,anon,authenticated,service_role;
grant select on public.private_moderator_chat_room_events to authenticated;
create policy studio_private_room_event_read on public.private_moderator_chat_room_events for select to authenticated using (
 exists(select 1 from private_moderator_chat_internal.read_scope() s where s.room_id=private_moderator_chat_room_events.room_id and s.owner_id=private_moderator_chat_room_events.owner_id)
);
do $$begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(
 select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='private_moderator_chat_room_events')
 then alter publication supabase_realtime add table public.private_moderator_chat_room_events;end if;
end $$;

create or replace function public.private_room_clear_history(p_room_id uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare scope record; removed integer; cutoff timestamptz;
begin
 if p_confirm is distinct from true then raise exception 'Explicit confirmation required' using errcode='22023';end if;
 -- Exclusive assignment lock serializes against existing message send RPCs.
 select a.room_id,a.owner_id into scope from private_moderator_chat_internal.current_assignment() a
 join public.admin_users o on o.user_id=a.owner_id join public.comment_moderators m on m.user_id=a.moderator_id and m.private_chat_room_id=a.room_id
 where a.room_id=p_room_id and a.viewer_role='owner' and a.owner_id=auth.uid()
 for update of o,m;
 if not found then raise exception 'Only the active owner may clear a private room' using errcode='42501';end if;
 cutoff:=clock_timestamp();
 insert into private_moderator_chat_internal.media_purge_queue(path,room_id,owner_id)
 select attachment_path,room_id,owner_id from public.private_moderator_chat_messages
 where room_id=scope.room_id and owner_id=scope.owner_id and cleared_at is null and attachment_path is not null
 on conflict(path) do nothing;
 -- Scrub all text and file metadata, leaving non-content tombstones only.
 -- Avoid physical row DELETE: Supabase Realtime cannot enforce RLS on DELETE events.
 update public.private_moderator_chat_messages set cleared_at=cutoff,body='[cleared]',
  attachment_path=null,attachment_name=null,attachment_mime=null,attachment_bytes=null,attachment_kind=null,attachment_has_caption=false,attachment_duration_seconds=null
 where room_id=scope.room_id and owner_id=scope.owner_id and cleared_at is null;
 get diagnostics removed=row_count;
 insert into public.private_moderator_chat_room_events(room_id,owner_id,event_type) values(scope.room_id,scope.owner_id,'history_cleared');
 return jsonb_build_object('ok',true,'cleared_count',removed,'cleared_at',cutoff);
end $$;
revoke all on function public.private_room_clear_history(uuid,boolean) from public,anon,authenticated;
grant execute on function public.private_room_clear_history(uuid,boolean) to authenticated;

-- Client uses real Storage API to physically remove queued objects, never
-- modifying storage.objects metadata directly. Queue persists for retry.
create or replace function public.private_room_pending_media_purge(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare scope record; paths jsonb;
begin
 select a.room_id,a.owner_id into scope from private_moderator_chat_internal.current_assignment() a
 where a.room_id=p_room_id and a.viewer_role='owner' and a.owner_id=auth.uid();
 if not found then raise exception 'Only the active owner may purge private attachments' using errcode='42501';end if;
 delete from private_moderator_chat_internal.media_purge_queue q
 where q.room_id=scope.room_id and q.owner_id=scope.owner_id
 and not exists(select 1 from storage.objects o where o.bucket_id='studio-private-room-media' and o.name=q.path);
 select coalesce(jsonb_agg(x.path),'[]'::jsonb) into paths from(
 select q.path from private_moderator_chat_internal.media_purge_queue q where q.room_id=scope.room_id and q.owner_id=scope.owner_id order by q.queued_at limit 50
 ) x;
 return jsonb_build_object('paths',paths,'pending_count',(select count(*) from private_moderator_chat_internal.media_purge_queue q where q.room_id=scope.room_id and q.owner_id=scope.owner_id));
end $$;
revoke all on function public.private_room_pending_media_purge(uuid) from public,anon,authenticated;
grant execute on function public.private_room_pending_media_purge(uuid) to authenticated;
