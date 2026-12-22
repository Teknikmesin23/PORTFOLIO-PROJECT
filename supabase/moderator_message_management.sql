-- Moderator management is deliberately separate from every owner RPC.
-- Ownership is server-side and tied to the authenticated account, not the display name.
create table if not exists private_moderator_chat_internal.comment_authorship (
  comment_id uuid primary key references public.comments(id) on delete cascade,
  author_user_id uuid not null
);
alter table private_moderator_chat_internal.comment_authorship enable row level security;
revoke all on private_moderator_chat_internal.comment_authorship from public, anon, authenticated;
-- The existing system permits one moderator at a time. Existing verified replies
-- within the sole active assignment predate this mapping; attribute only those.
insert into private_moderator_chat_internal.comment_authorship(comment_id, author_user_id)
select c.id,m.user_id from public.comments c cross join public.comment_moderators m
where c.is_moderator and not c.is_admin and not c.is_deleted and c.created_at>=m.created_at
and (select count(*) from public.comment_moderators)=1
on conflict(comment_id) do nothing;

create or replace function private_moderator_chat_internal.capture_comment_author()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.is_moderator and not new.is_admin then
    if auth.uid() is null or public.is_verified_admin() or not exists(
      select 1 from public.comment_moderators m join auth.users u on u.id=m.user_id
      where m.user_id=auth.uid() and u.email_confirmed_at is not null
    ) then raise exception 'Moderator author verification required' using errcode='42501'; end if;
    insert into private_moderator_chat_internal.comment_authorship(comment_id,author_user_id)
    values(new.id,auth.uid());
  end if;
  return new;
end $$;
revoke all on function private_moderator_chat_internal.capture_comment_author() from public,anon,authenticated;
create trigger studio_capture_comment_author after insert on public.comments
for each row when (new.is_moderator is true) execute function private_moderator_chat_internal.capture_comment_author();

create or replace function public.moderator_owned_comment_ids()
returns uuid[] language plpgsql stable security definer set search_path='' as $$
begin
  if auth.uid() is null or public.is_verified_admin() or coalesce(auth.jwt()->>'is_anonymous','false')='true'
    or not exists(select 1 from public.comment_moderators m join auth.users u on u.id=m.user_id where m.user_id=auth.uid() and u.email_confirmed_at is not null)
  then raise exception 'Moderator verification required' using errcode='42501'; end if;
  return coalesce((select array_agg(a.comment_id) from private_moderator_chat_internal.comment_authorship a join public.comments c on c.id=a.comment_id where a.author_user_id=auth.uid() and c.is_moderator and not c.is_admin and not c.is_deleted),'{}'::uuid[]);
end $$;
revoke all on function public.moderator_owned_comment_ids() from public,anon,authenticated;
grant execute on function public.moderator_owned_comment_ids() to authenticated;

create or replace function public.moderator_manage_comment(p_comment_id uuid,p_action text,p_message text default null,p_pinned boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  subject uuid:=auth.uid();
  target public.comments;
  own boolean:=false;
begin
  if subject is null or public.is_verified_admin() or coalesce(auth.jwt()->>'is_anonymous','false')='true' then
    raise exception 'Moderator verification required' using errcode='42501';
  end if;
  -- Lock the active assignment against removal during each moderation operation.
  perform 1 from public.comment_moderators m join auth.users u on u.id=m.user_id
    where m.user_id=subject and u.email_confirmed_at is not null for share of m;
  if not found then raise exception 'Moderator verification required' using errcode='42501'; end if;
  if p_comment_id is null or p_action is null or p_action not in ('edit','delete','pin') then raise exception 'Invalid moderation action' using errcode='22023'; end if;
  select * into target from public.comments where id=p_comment_id for update;
  if not found or target.is_deleted or target.is_admin then raise exception 'Protected or unavailable comment' using errcode='42501'; end if;
  if target.is_moderator then
    select exists(select 1 from private_moderator_chat_internal.comment_authorship a where a.comment_id=target.id and a.author_user_id=subject) into own;
    if not own then raise exception 'Other moderator comment is protected' using errcode='42501'; end if;
  end if;
  if p_action='edit' then
    if not own then raise exception 'Only your own moderator comments can be edited' using errcode='42501'; end if;
    if p_message is null or char_length(btrim(p_message))<1 or char_length(p_message)>1000 then raise exception 'Invalid comment text' using errcode='22023'; end if;
    update public.comments set message=p_message where id=target.id and is_admin is false and is_deleted is false;
  elsif p_action='pin' then
    if target.parent_id is not null or p_pinned is null then raise exception 'Only active top-level comments can be pinned' using errcode='22023'; end if;
    update public.comments set is_pinned=p_pinned,pinned_at=case when p_pinned then clock_timestamp() else null end
      where id=target.id and is_admin is false and is_deleted is false;
  else
    -- Never cascade-delete a conversation: an admin reply (or any other child) must remain intact.
    -- Tombstones are excluded from public lists unless they have visible descendants.
    update public.comments set is_deleted=true,is_pinned=false,pinned_at=null,author_name='[deleted]',message='',avatar_url=null,
      reactions='{"like":0,"love":0,"party":0}'::jsonb
      where id=target.id and is_admin is false and is_deleted is false;
    delete from public.comment_ownership where comment_id=target.id;
  end if;
  return jsonb_build_object('ok',true,'server_now',clock_timestamp());
end $$;
revoke all on function public.moderator_manage_comment(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.moderator_manage_comment(uuid,text,text,boolean) to authenticated;
