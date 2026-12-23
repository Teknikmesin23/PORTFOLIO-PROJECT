-- Public comments: retain a technical character ceiling; separate verified-role word limits.
-- Existing role permissions, authentication, comments, replies, and history are unchanged.
begin;
alter table public.comments drop constraint comments_message_length;
alter table public.comments add constraint comments_message_length check (
  (is_deleted=true and char_length(message)<=4000)
  or (is_deleted=false and char_length(btrim(message))>=1 and char_length(message)<=4000)
);

CREATE OR REPLACE FUNCTION public.admin_create_comment(p_message text, p_parent_id uuid DEFAULT NULL::uuid, p_profile_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  clean_profile text;
  resolved_parent_id uuid := null;
  resolved_reply_to text := null;
  effective_pinned boolean := false;
  effective_pinned_at timestamptz := null;
  parent_row record;
  raw_token text;
  inserted_row public.comments;
begin
  if not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required';
  end if;

  if p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 4000 then
    raise exception 'Invalid comment message';
  end if;

  clean_profile := btrim(coalesce(p_profile_id, ''));
  if char_length(clean_profile) < 8 or char_length(clean_profile) > 128 then
    clean_profile := encode(extensions.gen_random_bytes(16), 'hex');
  end if;

  if p_parent_id is not null then
    select id, parent_id, author_name, is_deleted
      into parent_row
      from public.comments
     where id = p_parent_id;

    if not found or parent_row.is_deleted then
      raise exception 'Target comment not found';
    end if;

    -- Keep the root parent for moderation; separately record the exact reply target.
    resolved_parent_id := coalesce(parent_row.parent_id, parent_row.id);
    resolved_reply_to := parent_row.author_name;
  else
    effective_pinned := true;
    effective_pinned_at := now();
  end if;

  insert into public.comments (
    parent_id,
    reply_target_id,
    reply_to_author,
    is_deleted,
    is_admin,
    is_pinned,
    pinned_at,
    author_name,
    message,
    avatar_url
  )
  values (
    resolved_parent_id,
    p_parent_id,
    resolved_reply_to,
    false,
    true,
    effective_pinned,
    effective_pinned_at,
    'Developer Project',
    p_message,
    'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png'
  )
  returning * into inserted_row;

  raw_token := encode(extensions.gen_random_bytes(24), 'hex');

  insert into public.comment_ownership (comment_id, profile_id, owner_token_hash)
  values (
    inserted_row.id,
    clean_profile,
    encode(extensions.digest(raw_token, 'sha256'), 'hex')
  );

  return jsonb_build_object(
    'comment', to_jsonb(inserted_row),
    'owner_token', raw_token,
    'server_now', now()
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.admin_edit_own_comment(p_comment_id uuid, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  updated_row public.comments;
begin
  if auth.uid() is null or not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required' using errcode = '42501';
  end if;
  if p_comment_id is null or p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 4000 then
    raise exception 'Invalid comment message' using errcode = '22023';
  end if;
  update public.comments
     set message = p_message
   where id = p_comment_id and is_admin is true and is_deleted is false
   returning * into updated_row;
  if not found then
    raise exception 'Only owner-authored active comments can be edited' using errcode = '42501';
  end if;
  return jsonb_build_object('comment',to_jsonb(updated_row),'server_now',now());
end;
$function$;

CREATE OR REPLACE FUNCTION public.create_visitor_comment(p_author_name text, p_message text, p_parent_id uuid DEFAULT NULL::uuid, p_profile_id text DEFAULT NULL::text, p_avatar_url text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  caller_is_admin boolean := public.is_verified_admin();
  clean_name text;
  effective_name text;
  effective_avatar text := null;
  clean_avatar text := nullif(btrim(coalesce(p_avatar_url, '')), '');
  effective_pinned boolean := false;
  effective_pinned_at timestamptz := null;
  clean_profile text;
  resolved_parent_id uuid := null;
  resolved_reply_to text := null;
  parent_row record;
  raw_token text;
  inserted_row public.comments;
begin
  if caller_is_admin then
    effective_name := 'Developer Project';
    effective_avatar := 'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';
  else
    clean_name := btrim(coalesce(p_author_name, ''));
    if char_length(clean_name) < 1 or char_length(clean_name) > 80 then
      raise exception 'Invalid display name';
    end if;
    if lower(clean_name) = 'developer project' then
      raise exception 'Display name reserved for verified administrator';
    end if;
    effective_name := clean_name;

    if clean_avatar is not null and (
      clean_avatar ~* '^https?://'
      or (
        clean_avatar ~* '^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$'
        and char_length(clean_avatar) <= 96000
      )
    ) then
      effective_avatar := clean_avatar;
    end if;
  end if;

  if p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 4000 then
    raise exception 'Invalid comment message';
  end if;

  clean_profile := btrim(coalesce(p_profile_id, ''));
  if char_length(clean_profile) < 8 or char_length(clean_profile) > 128 then
    clean_profile := encode(extensions.gen_random_bytes(16), 'hex');
  end if;

  if p_parent_id is not null then
    select id, parent_id, author_name, is_deleted
      into parent_row
      from public.comments
     where id = p_parent_id;

    if not found or parent_row.is_deleted then
      raise exception 'Target comment not found';
    end if;

    -- Keep the root parent for moderation; separately record the exact reply target.
    resolved_parent_id := coalesce(parent_row.parent_id, parent_row.id);
    resolved_reply_to := parent_row.author_name;
  end if;

  if caller_is_admin and resolved_parent_id is null then
    effective_pinned := true;
    effective_pinned_at := now();
  end if;

  insert into public.comments (
    parent_id,
    reply_target_id,
    reply_to_author,
    is_deleted,
    is_admin,
    is_pinned,
    pinned_at,
    author_name,
    message,
    avatar_url
  )
  values (
    resolved_parent_id,
    p_parent_id,
    resolved_reply_to,
    false,
    caller_is_admin,
    effective_pinned,
    effective_pinned_at,
    effective_name,
    p_message,
    effective_avatar
  )
  returning * into inserted_row;

  raw_token := encode(extensions.gen_random_bytes(24), 'hex');

  insert into public.comment_ownership (comment_id, profile_id, owner_token_hash)
  values (
    inserted_row.id,
    clean_profile,
    encode(extensions.digest(raw_token, 'sha256'), 'hex')
  );

  return jsonb_build_object(
    'comment', to_jsonb(inserted_row),
    'owner_token', raw_token,
    'server_now', now()
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.moderator_manage_comment(p_comment_id uuid, p_action text, p_message text DEFAULT NULL::text, p_pinned boolean DEFAULT NULL::boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    if p_message is null or char_length(btrim(p_message))<1 or char_length(p_message) > 4000 then raise exception 'Invalid comment text' using errcode='22023'; end if;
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
end $function$;

CREATE OR REPLACE FUNCTION public.moderator_reply_comment(p_message text, p_parent_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  canonical_name text;
  canonical_avatar text;
  target_row public.comments;
  root_id uuid;
  inserted_row public.comments;
begin
  if auth.uid() is null or public.is_verified_admin() then
    raise exception 'Forbidden: moderator verification required' using errcode='42501';
  end if;
  select m.display_name,m.avatar_url into canonical_name,canonical_avatar
  from public.comment_moderators m
  join auth.users u on u.id=m.user_id and u.email_confirmed_at is not null
  where m.user_id=auth.uid()
  for share of m;
  if canonical_name is null then
    raise exception 'Forbidden: moderator verification required' using errcode='42501';
  end if;
  if p_parent_id is null or p_message is null or char_length(btrim(p_message))<1 or char_length(p_message) > 4000 then
    raise exception 'Invalid reply or parent comment' using errcode='22023';
  end if;
  select * into target_row from public.comments where id=p_parent_id for share;
  if not found or target_row.is_deleted then
    raise exception 'Target comment not available' using errcode='22023';
  end if;
  root_id:=coalesce(target_row.parent_id,target_row.id);
  if root_id<>target_row.id then
    perform 1 from public.comments where id=root_id and parent_id is null and not is_deleted for share;
    if not found then raise exception 'Target comment thread not available' using errcode='22023'; end if;
  end if;
  insert into public.comments(parent_id,reply_target_id,reply_to_author,is_deleted,is_admin,is_moderator,is_pinned,pinned_at,author_name,message,avatar_url)
  values(root_id,p_parent_id,target_row.author_name,false,false,true,false,null,canonical_name,p_message,canonical_avatar)
  returning * into inserted_row;
  return jsonb_build_object('comment',to_jsonb(inserted_row),'server_now',now());
end;
$function$;

create or replace function public.enforce_public_comment_word_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  normalized text;
  max_words integer;
begin
  if tg_op = 'UPDATE' then
    if new.message is not distinct from old.message then return new; end if;
  end if;
  max_words := case when new.is_admin or new.is_moderator then 300 else 150 end;
  normalized := pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(new.message,''),'[[:space:]]+',' ','g'));
  if normalized <> '' and pg_catalog.cardinality(pg_catalog.string_to_array(normalized,' ')) > max_words then
    raise exception 'Public comment exceeds word limit' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_public_comment_word_limit() from public, anon, authenticated;
drop trigger if exists enforce_public_comment_word_limit on public.comments;
create trigger enforce_public_comment_word_limit
before insert or update of message on public.comments
for each row execute function public.enforce_public_comment_word_limit();
commit;
