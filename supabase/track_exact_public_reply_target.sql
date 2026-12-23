-- Keep root parent_id and all moderation/ownership logic unchanged.
-- Store the exact public reply target for reliable display-only threading.
alter table public.comments add column if not exists reply_target_id uuid;
comment on column public.comments.reply_target_id is 'Exact public target comment; parent_id remains the root thread for moderation. Legacy rows may be null.';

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

  if p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 1000 then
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

  if p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 1000 then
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
  if p_parent_id is null or p_message is null or char_length(btrim(p_message))<1 or char_length(p_message)>1000 then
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
