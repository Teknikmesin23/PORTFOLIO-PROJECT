-- Supabase Setup SQL for project: daffa-zain-portfolio
-- Idempotent migration: safe to run on fresh or existing databases in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Visitor Comments Table (Threaded Guestbook with Server-Side Soft-Delete Tombstones)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.comments(id) on delete cascade,
  reply_to_author text,
  is_deleted boolean not null default false,
  author_name text not null,
  message text not null,
  avatar_url text,
  reactions jsonb not null default '{"like": 0, "love": 0, "party": 0}'::jsonb,
  created_at timestamptz not null default now(),
  constraint comments_author_name_length check (
    char_length(btrim(author_name)) between 1 and 80
  ),
  constraint comments_message_length check (
    (is_deleted = true and char_length(message) <= 1000)
    or (is_deleted = false and char_length(btrim(message)) >= 1 and char_length(message) <= 1000)
  ),
  constraint comments_avatar_url_check check (
    avatar_url is null or avatar_url ~* '^https?://'
  )
);

-- Safely add new columns & constraints if upgrading from an earlier schema
alter table public.comments add column if not exists parent_id uuid references public.comments(id) on delete cascade;
alter table public.comments add column if not exists reply_to_author text;
alter table public.comments add column if not exists is_deleted boolean not null default false;
alter table public.comments add column if not exists is_admin boolean not null default false;
alter table public.comments add column if not exists is_pinned boolean not null default false;
alter table public.comments add column if not exists pinned_at timestamptz;

alter table public.comments drop constraint if exists comments_message_length;
alter table public.comments add constraint comments_message_length check (
  (is_deleted = true and char_length(message) <= 1000)
  or (is_deleted = false and char_length(btrim(message)) >= 1 and char_length(message) <= 1000)
);

alter table public.comments drop constraint if exists comments_avatar_url_check;
alter table public.comments add constraint comments_avatar_url_check check (
  avatar_url is null
  or avatar_url ~* '^https?://'
  or (
    avatar_url ~* '^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$'
    and char_length(avatar_url) <= 96000
  )
);

alter table public.comments drop constraint if exists comments_no_self_parent;
alter table public.comments add constraint comments_no_self_parent check (
  parent_id is null or parent_id <> id
);

create index if not exists comments_created_at_idx
  on public.comments (created_at desc);

create index if not exists comments_parent_id_idx
  on public.comments (parent_id, created_at asc);

create index if not exists comments_pinned_idx
  on public.comments (is_pinned desc, pinned_at desc nulls last, created_at desc);

-- Safely heal any previously created Developer Project admin comment before is_admin/avatar backfill
update public.comments
   set is_admin = true,
       avatar_url = coalesce(
         nullif(btrim(avatar_url), ''),
         'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png'
       )
 where is_deleted = false
   and author_name = 'Developer Project'
   and (
     is_pinned = true
     or avatar_url = 'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png'
   )
   and (is_admin = false or avatar_url is null);

-- 2. Private Ownership & Verified Admin Allowlist Tables (Never Exposed Directly to Clients)
create table if not exists public.comment_ownership (
  comment_id uuid primary key references public.comments(id) on delete cascade,
  profile_id text not null,
  owner_token_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.comment_ownership enable row level security;
revoke all on table public.comment_ownership from anon, authenticated;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Developer Project',
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;

create or replace function public.is_verified_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.admin_users au
      where au.user_id = auth.uid()
    );
$$;

revoke all on function public.is_verified_admin() from public;
grant execute on function public.is_verified_admin() to anon, authenticated;

create or replace function public.verify_admin_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  verified boolean := public.is_verified_admin();
begin
  return jsonb_build_object(
    'is_admin', verified,
    'display_name', case when verified then 'Developer Project' else null end,
    'role_label', case when verified then 'ADMIN' else null end,
    'avatar_url', case when verified then 'https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png' else null end
  );
end;
$$;

revoke all on function public.verify_admin_status() from public;
grant execute on function public.verify_admin_status() to anon, authenticated;

-- 3. Public Comments Row Level Security
alter table public.comments enable row level security;

drop policy if exists "Public can read visitor comments" on public.comments;
create policy "Public can read visitor comments"
  on public.comments
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can post visitor comments" on public.comments;
create policy "Anyone can post visitor comments"
  on public.comments
  for insert
  to anon, authenticated
  with check (
    is_deleted = false
    and is_admin = false
    and is_pinned = false
    and pinned_at is null
    and lower(btrim(author_name)) <> 'developer project'
    and (
      avatar_url is null
      or avatar_url ~* '^https?://'
      or (
        avatar_url ~* '^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$'
        and char_length(avatar_url) <= 96000
      )
    )
    and char_length(btrim(author_name)) between 1 and 80
    and char_length(btrim(message)) >= 1
    and char_length(message) <= 1000
  );

-- 4. RPC: Create Verified Admin Comment or Reply (Strict Server-Side Admin Enforcement)
create or replace function public.admin_create_comment(
  p_message text,
  p_parent_id uuid default null,
  p_profile_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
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

    -- Keep threads crisp at 1 nested reply level while preserving @reply attribution
    resolved_parent_id := coalesce(parent_row.parent_id, parent_row.id);
    resolved_reply_to := parent_row.author_name;
  else
    effective_pinned := true;
    effective_pinned_at := now();
  end if;

  insert into public.comments (
    parent_id,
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
$$;

revoke all on function public.admin_create_comment(text, uuid, text) from public;
grant execute on function public.admin_create_comment(text, uuid, text) to authenticated;

-- 4b. RPC: Create Visitor Comment / Reply (Also honors verified admin if called directly, blocks visitor spoofing)
drop function if exists public.create_visitor_comment(text, text, uuid, text);
drop function if exists public.create_visitor_comment(text, text, uuid, text, text);

create or replace function public.create_visitor_comment(
  p_author_name text,
  p_message text,
  p_parent_id uuid default null,
  p_profile_id text default null,
  p_avatar_url text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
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

    -- Keep threads crisp at 1 nested reply level while preserving @reply attribution
    resolved_parent_id := coalesce(parent_row.parent_id, parent_row.id);
    resolved_reply_to := parent_row.author_name;
  end if;

  if caller_is_admin and resolved_parent_id is null then
    effective_pinned := true;
    effective_pinned_at := now();
  end if;

  insert into public.comments (
    parent_id,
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
$$;

revoke all on function public.create_visitor_comment(text, text, uuid, text, text) from public;
grant execute on function public.create_visitor_comment(text, text, uuid, text, text)
  to anon, authenticated;

-- 5. RPC: 30-Second Visitor Self-Delete (Checks Ownership + Server Elapsed Time, Preserves Active Replies)
create or replace function public.delete_own_comment(
  p_comment_id uuid,
  p_profile_id text,
  p_owner_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_row public.comments;
  own_row public.comment_ownership;
  expected_hash text;
  has_live_replies boolean := false;
  updated_row public.comments;
  removed_parent_id uuid := null;
begin
  if p_comment_id is null or coalesce(btrim(p_profile_id), '') = '' or coalesce(btrim(p_owner_token), '') = '' then
    raise exception 'Missing ownership credentials';
  end if;

  select *
    into target_row
    from public.comments
   where id = p_comment_id
   for update;

  if not found or target_row.is_deleted then
    raise exception 'Comment not found';
  end if;

  select *
    into own_row
    from public.comment_ownership
   where comment_id = p_comment_id
   for update;

  if not found then
    raise exception 'Ownership verification failed';
  end if;

  expected_hash := encode(extensions.digest(btrim(p_owner_token), 'sha256'), 'hex');
  if own_row.profile_id <> btrim(p_profile_id) or own_row.owner_token_hash <> expected_hash then
    raise exception 'Forbidden: not comment owner';
  end if;

  if (now() - target_row.created_at) > interval '30 seconds' then
    raise exception 'Delete window expired';
  end if;

  select exists(
    select 1
      from public.comments child
     where child.parent_id = p_comment_id
       and child.is_deleted = false
  ) into has_live_replies;

  if has_live_replies then
    update public.comments
       set is_deleted = true,
           is_admin = false,
           is_pinned = false,
           pinned_at = null,
           author_name = '[deleted]',
           message = '',
           avatar_url = null,
           reactions = '{"like": 0, "love": 0, "party": 0}'::jsonb
     where id = p_comment_id
     returning * into updated_row;

    delete from public.comment_ownership where comment_id = p_comment_id;

    return jsonb_build_object(
      'mode', 'soft_deleted',
      'comment', to_jsonb(updated_row),
      'server_now', now()
    );
  end if;

  delete from public.comments where id = p_comment_id;

  -- Clean up an empty soft-deleted parent once its last reply is deleted
  if target_row.parent_id is not null then
    if exists(
      select 1
        from public.comments parent
       where parent.id = target_row.parent_id
         and parent.is_deleted = true
    ) and not exists(
      select 1
        from public.comments sibling
       where sibling.parent_id = target_row.parent_id
         and sibling.is_deleted = false
    ) then
      delete from public.comments where id = target_row.parent_id;
      removed_parent_id := target_row.parent_id;
    end if;
  end if;

  return jsonb_build_object(
    'mode', 'hard_deleted',
    'deleted_id', p_comment_id,
    'removed_parent_id', removed_parent_id,
    'server_now', now()
  );
end;
$$;

grant execute on function public.delete_own_comment(uuid, text, text)
  to anon, authenticated;

-- 5b. RPC: Verified Admin Delete (No 30s Cap, Protects Active Replies with Tombstone)
create or replace function public.admin_delete_comment(
  p_comment_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_row public.comments;
  has_live_replies boolean := false;
  updated_row public.comments;
  removed_parent_id uuid := null;
begin
  if not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required';
  end if;

  if p_comment_id is null then
    raise exception 'Missing comment id';
  end if;

  select *
    into target_row
    from public.comments
   where id = p_comment_id
   for update;

  if not found or target_row.is_deleted then
    raise exception 'Comment not found';
  end if;

  select exists(
    select 1
      from public.comments child
     where child.parent_id = p_comment_id
       and child.is_deleted = false
  ) into has_live_replies;

  if has_live_replies then
    update public.comments
       set is_deleted = true,
           is_admin = false,
           is_pinned = false,
           pinned_at = null,
           author_name = '[deleted]',
           message = '',
           avatar_url = null,
           reactions = '{"like": 0, "love": 0, "party": 0}'::jsonb
     where id = p_comment_id
     returning * into updated_row;

    delete from public.comment_ownership where comment_id = p_comment_id;

    return jsonb_build_object(
      'mode', 'soft_deleted',
      'comment', to_jsonb(updated_row),
      'server_now', now()
    );
  end if;

  delete from public.comments where id = p_comment_id;

  if target_row.parent_id is not null then
    if exists(
      select 1
        from public.comments parent
       where parent.id = target_row.parent_id
         and parent.is_deleted = true
    ) and not exists(
      select 1
        from public.comments sibling
       where sibling.parent_id = target_row.parent_id
         and sibling.is_deleted = false
    ) then
      delete from public.comments where id = target_row.parent_id;
      removed_parent_id := target_row.parent_id;
    end if;
  end if;

  return jsonb_build_object(
    'mode', 'hard_deleted',
    'deleted_id', p_comment_id,
    'removed_parent_id', removed_parent_id,
    'server_now', now()
  );
end;
$$;

revoke all on function public.admin_delete_comment(uuid) from public;
grant execute on function public.admin_delete_comment(uuid) to authenticated;

-- 5c. RPC: Verified Admin Pin / Unpin Top-Level Comment
create or replace function public.admin_toggle_pin_comment(
  p_comment_id uuid,
  p_pinned boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_row public.comments;
  next_pinned boolean;
  updated_row public.comments;
begin
  if not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required';
  end if;

  if p_comment_id is null then
    raise exception 'Missing comment id';
  end if;

  select *
    into target_row
    from public.comments
   where id = p_comment_id
   for update;

  if not found or target_row.is_deleted then
    raise exception 'Comment not found';
  end if;

  if target_row.parent_id is not null then
    raise exception 'Only top-level comments can be pinned';
  end if;

  next_pinned := coalesce(p_pinned, not target_row.is_pinned);

  update public.comments
     set is_pinned = next_pinned,
         pinned_at = case when next_pinned then now() else null end
   where id = p_comment_id
   returning * into updated_row;

  return jsonb_build_object(
    'comment', to_jsonb(updated_row),
    'server_now', now()
  );
end;
$$;

revoke all on function public.admin_toggle_pin_comment(uuid, boolean) from public;
grant execute on function public.admin_toggle_pin_comment(uuid, boolean) to authenticated;

-- 6. RPC: Atomic Reaction Toggle (Skips Deleted Comments)
create or replace function public.increment_comment_reaction(
  target_comment_id uuid,
  reaction_key text,
  delta integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_reactions jsonb;
  current_count integer;
  next_count integer;
  deleted_flag boolean;
begin
  if reaction_key not in ('like', 'love', 'party') then
    raise exception 'Invalid reaction key: %', reaction_key;
  end if;

  if delta not in (-1, 1) then
    raise exception 'Invalid reaction delta: %', delta;
  end if;

  select coalesce((reactions ->> reaction_key)::integer, 0), is_deleted
    into current_count, deleted_flag
    from public.comments
    where id = target_comment_id
    for update;

  if not found or deleted_flag then
    raise exception 'Comment not available: %', target_comment_id;
  end if;

  next_count := greatest(0, current_count + delta);

  update public.comments
     set reactions = jsonb_set(
       coalesce(reactions, '{"like":0,"love":0,"party":0}'::jsonb),
       array[reaction_key],
       to_jsonb(next_count),
       true
     )
   where id = target_comment_id
   returning reactions into updated_reactions;

  return updated_reactions;
end;
$$;

grant execute on function public.increment_comment_reaction(uuid, text, integer)
  to anon, authenticated;

-- 7. Visitor Comment Avatar Bucket & Safe Public Upload Policies
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'comment-avatars',
      'comment-avatars',
      true,
      2097152,
      array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    )
    on conflict (id) do update
    set public = true,
        file_size_limit = 2097152,
        allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    drop policy if exists "Public can view comment avatars" on storage.objects;
    create policy "Public can view comment avatars"
      on storage.objects
      for select
      to anon, authenticated
      using (bucket_id = 'comment-avatars');

    drop policy if exists "Anyone can upload comment avatars" on storage.objects;
    create policy "Anyone can upload comment avatars"
      on storage.objects
      for insert
      to anon, authenticated
      with check (bucket_id = 'comment-avatars');
  end if;
end $$;

-- 8. Genuine Visitor Statistics Tables & Realtime Summary (Zero Fake Data)
create table if not exists public.site_visitor_sessions (
  profile_id text primary key,
  country text,
  city text,
  last_seen_at timestamptz not null default now(),
  first_seen_at timestamptz not null default now()
);

create index if not exists site_visitor_sessions_last_seen_idx
  on public.site_visitor_sessions (last_seen_at desc);

alter table public.site_visitor_sessions enable row level security;
revoke all on table public.site_visitor_sessions from anon, authenticated;

create table if not exists public.site_daily_visits (
  visit_date date primary key,
  visit_count bigint not null default 0
);

alter table public.site_daily_visits enable row level security;
revoke all on table public.site_daily_visits from anon, authenticated;

create table if not exists public.site_visitor_dedup_day (
  visit_date date not null,
  profile_id text not null,
  primary key (visit_date, profile_id)
);

alter table public.site_visitor_dedup_day enable row level security;
revoke all on table public.site_visitor_dedup_day from anon, authenticated;

create table if not exists public.site_stats_summary (
  id smallint primary key default 1,
  active_count integer not null default 0,
  total_visits bigint not null default 0,
  updated_at timestamptz not null default now(),
  constraint site_stats_singleton check (id = 1)
);

insert into public.site_stats_summary (id, active_count, total_visits)
values (1, 0, 0)
on conflict (id) do nothing;

alter table public.site_stats_summary enable row level security;

drop policy if exists "Public can read visitor summary" on public.site_stats_summary;
create policy "Public can read visitor summary"
  on public.site_stats_summary
  for select
  to anon, authenticated
  using (true);

create or replace function public.refresh_site_stats_summary()
returns public.site_stats_summary
language plpgsql
security definer
set search_path = public
as $$
declare
  v_active integer := 0;
  v_total bigint := 0;
  v_row public.site_stats_summary;
begin
  select count(*)::integer
    into v_active
    from public.site_visitor_sessions
   where last_seen_at >= now() - interval '65 seconds';

  select coalesce(sum(visit_count), 0)::bigint
    into v_total
    from public.site_daily_visits;

  insert into public.site_stats_summary (id, active_count, total_visits, updated_at)
  values (1, v_active, v_total, now())
  on conflict (id) do update
  set active_count = excluded.active_count,
      total_visits = excluded.total_visits,
      updated_at = excluded.updated_at
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.record_visitor_ping(
  p_profile_id text,
  p_country text default null,
  p_city text default null,
  p_count_visit boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_profile text := btrim(coalesce(p_profile_id, ''));
  clean_country text := nullif(left(btrim(coalesce(p_country, '')), 64), '');
  clean_city text := nullif(left(btrim(coalesce(p_city, '')), 64), '');
  today_utc date := (now() at time zone 'utc')::date;
  inserted_day boolean := false;
  summary_row public.site_stats_summary;
begin
  if char_length(clean_profile) < 8 or char_length(clean_profile) > 128 then
    raise exception 'Invalid profile id';
  end if;

  insert into public.site_visitor_sessions (profile_id, country, city, last_seen_at, first_seen_at)
  values (clean_profile, clean_country, clean_city, now(), now())
  on conflict (profile_id) do update
  set last_seen_at = now(),
      country = coalesce(excluded.country, site_visitor_sessions.country),
      city = coalesce(excluded.city, site_visitor_sessions.city);

  if p_count_visit then
    insert into public.site_visitor_dedup_day (visit_date, profile_id)
    values (today_utc, clean_profile)
    on conflict (visit_date, profile_id) do nothing;

    if found then
      insert into public.site_daily_visits (visit_date, visit_count)
      values (today_utc, 1)
      on conflict (visit_date) do update
      set visit_count = site_daily_visits.visit_count + 1;
      inserted_day := true;
    end if;
  end if;

  -- Prune expired ephemeral sessions older than 24 hours
  delete from public.site_visitor_sessions
   where last_seen_at < now() - interval '24 hours';

  summary_row := public.refresh_site_stats_summary();

  return jsonb_build_object(
    'active_count', summary_row.active_count,
    'total_visits', summary_row.total_visits,
    'counted_today', inserted_day,
    'server_now', now()
  );
end;
$$;

grant execute on function public.record_visitor_ping(text, text, text, boolean)
  to anon, authenticated;

create or replace function public.mark_visitor_offline(p_profile_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_profile text := btrim(coalesce(p_profile_id, ''));
  summary_row public.site_stats_summary;
begin
  if char_length(clean_profile) >= 8 then
    delete from public.site_visitor_sessions where profile_id = clean_profile;
  end if;

  summary_row := public.refresh_site_stats_summary();
  return jsonb_build_object(
    'active_count', summary_row.active_count,
    'total_visits', summary_row.total_visits,
    'server_now', now()
  );
end;
$$;

grant execute on function public.mark_visitor_offline(text)
  to anon, authenticated;

create or replace function public.get_visitor_stats(p_days integer default 84)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  bounded_days integer := greatest(7, least(coalesce(p_days, 84), 365));
  start_day date := ((now() at time zone 'utc')::date - (bounded_days - 1));
  summary_row public.site_stats_summary;
  daily_json jsonb;
  locations_json jsonb;
begin
  summary_row := public.refresh_site_stats_summary();

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'date', to_char(d.visit_date, 'YYYY-MM-DD'),
        'count', d.visit_count
      )
      order by d.visit_date asc
    ),
    '[]'::jsonb
  )
    into daily_json
    from public.site_daily_visits d
   where d.visit_date >= start_day;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'country', loc.country,
        'city', loc.city,
        'count', loc.cnt
      )
      order by loc.cnt desc, loc.country asc
    ),
    '[]'::jsonb
  )
    into locations_json
    from (
      select
        country,
        coalesce(city, '') as city,
        count(*)::integer as cnt
      from public.site_visitor_sessions
      where country is not null
      group by country, coalesce(city, '')
      order by count(*) desc
      limit 8
    ) loc;

  return jsonb_build_object(
    'active_count', summary_row.active_count,
    'total_visits', summary_row.total_visits,
    'daily_visits', daily_json,
    'locations', locations_json,
    'server_now', now(),
    'today_utc', to_char((now() at time zone 'utc')::date, 'YYYY-MM-DD')
  );
end;
$$;

grant execute on function public.get_visitor_stats(integer)
  to anon, authenticated;

-- 9. Enable Realtime Publications for Comments & Visitor Summary
alter table public.comments replica identity full;
alter table public.site_stats_summary replica identity full;

do $$
begin
  if not exists (
    select 1
      from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'comments'
  ) then
    alter publication supabase_realtime add table public.comments;
  end if;

  if not exists (
    select 1
      from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'site_stats_summary'
  ) then
    alter publication supabase_realtime add table public.site_stats_summary;
  end if;
end $$;

-- 10. Verified Owner / Admin Allowlist Setup (Manual Step in Supabase Dashboard)
-- Step A: In Supabase Dashboard -> Authentication -> Users -> Add user:
--   Create the single owner account (matching VITE_ADMIN_EMAIL, e.g. zaindaffa2005@gmail.com)
--   with the owner's chosen password and mark email as confirmed.
-- Step B: Register that Auth user's UUID into public.admin_users so only that account can
--   access verify_admin_status(), admin_delete_comment(), admin_toggle_pin_comment(),
--   and verified Developer Project identity:
--
-- insert into public.admin_users (user_id, display_name)
-- select id, 'Developer Project'
-- from auth.users
-- where email = 'zaindaffa2005@gmail.com'
-- on conflict (user_id) do update set display_name = excluded.display_name;

-- 11. Experience Records Books (Public Read, Strict Verified-Admin Write)
create table if not exists public.experience_records (
  id text primary key,
  is_deleted boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint experience_records_id_length check (char_length(btrim(id)) between 1 and 120)
);

alter table public.experience_records enable row level security;

drop policy if exists "Public can read experience records" on public.experience_records;
create policy "Public can read experience records"
  on public.experience_records
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Verified admin can insert experience records" on public.experience_records;
create policy "Verified admin can insert experience records"
  on public.experience_records
  for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "Verified admin can update experience records" on public.experience_records;
create policy "Verified admin can update experience records"
  on public.experience_records
  for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "Verified admin can delete experience records" on public.experience_records;
create policy "Verified admin can delete experience records"
  on public.experience_records
  for delete
  to authenticated
  using (public.is_verified_admin());

-- 12. Managed Spotify Playlists (Public Read, Strict Verified-Admin Write, Cross-Device Sync)
create table if not exists public.managed_playlists (
  id uuid primary key default gen_random_uuid(),
  spotify_playlist_id text not null unique,
  spotify_url text not null,
  title text not null,
  cover_url text,
  owner_name text,
  track_count integer not null default 0,
  sort_order integer not null default 0,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint managed_playlists_spotify_id_format check (
    spotify_playlist_id ~ '^[A-Za-z0-9]{15,30}$'
  ),
  constraint managed_playlists_spotify_url_check check (
    spotify_url ~* '^https://open\.spotify\.com/playlist/[A-Za-z0-9]{15,30}(\?.*)?$'
  ),
  constraint managed_playlists_title_length check (
    char_length(btrim(title)) between 1 and 160
  ),
  constraint managed_playlists_cover_url_check check (
    cover_url is null or cover_url ~* '^https://'
  ),
  constraint managed_playlists_track_count_check check (
    track_count >= 0 and track_count <= 20000
  )
);

-- Enforce strictly at most ONE default playlist at the database level
create unique index if not exists managed_playlists_single_default_idx
  on public.managed_playlists (is_default)
  where is_default = true;

create index if not exists managed_playlists_sort_order_idx
  on public.managed_playlists (sort_order asc, created_at asc);

-- Seed the portfolio's existing playlist as initial default only if table is empty
insert into public.managed_playlists (
  spotify_playlist_id,
  spotify_url,
  title,
  owner_name,
  sort_order,
  is_default
)
select
  '3DQEQis2vFIQQRT4VLHa3r',
  'https://open.spotify.com/playlist/3DQEQis2vFIQQRT4VLHa3r',
  'MY FAV SONGS',
  'Daffa Zain',
  0,
  true
where not exists (select 1 from public.managed_playlists);

alter table public.managed_playlists enable row level security;

drop policy if exists "Public can read managed playlists" on public.managed_playlists;
create policy "Public can read managed playlists"
  on public.managed_playlists
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Verified admin can insert managed playlists" on public.managed_playlists;
create policy "Verified admin can insert managed playlists"
  on public.managed_playlists
  for insert
  to authenticated
  with check (public.is_verified_admin());

drop policy if exists "Verified admin can update managed playlists" on public.managed_playlists;
create policy "Verified admin can update managed playlists"
  on public.managed_playlists
  for update
  to authenticated
  using (public.is_verified_admin())
  with check (public.is_verified_admin());

drop policy if exists "Verified admin can delete managed playlists" on public.managed_playlists;
create policy "Verified admin can delete managed playlists"
  on public.managed_playlists
  for delete
  to authenticated
  using (public.is_verified_admin());

-- Atomic RPC so changing the Default playlist never violates the single-default unique index
create or replace function public.admin_set_default_playlist(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_row public.managed_playlists;
begin
  if not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required';
  end if;

  if p_id is null then
    raise exception 'Missing playlist id';
  end if;

  select *
    into target_row
    from public.managed_playlists
   where id = p_id
   for update;

  if not found then
    raise exception 'Playlist not found';
  end if;

  update public.managed_playlists
     set is_default = false,
         updated_at = now()
   where is_default = true
     and id <> p_id;

  update public.managed_playlists
     set is_default = true,
         updated_at = now()
   where id = p_id
   returning * into target_row;

  return jsonb_build_object(
    'playlist', to_jsonb(target_row),
    'server_now', now()
  );
end;
$$;

revoke all on function public.admin_set_default_playlist(uuid) from public;
grant execute on function public.admin_set_default_playlist(uuid) to authenticated;

-- Enable Realtime sync for managed playlists across visitor sessions & devices
alter table public.managed_playlists replica identity full;

do $$
begin
  if not exists (
    select 1
      from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'managed_playlists'
  ) then
    alter publication supabase_realtime add table public.managed_playlists;
  end if;
end $$;


-- Reading & Notes Archive overrides. Existing archive content is the immutable default.
create table if not exists public.reading_archive_config (
  entry_id text primary key check (entry_id ~ '^[a-zA-Z0-9:_-]{1,120}$'),
  category text not null check (category in ('books','journal','berkshire','notes','settings')),
  status text not null default 'visible' check (status in ('visible','hidden','deleted')),
  sort_order integer check (sort_order is null or sort_order between 0 and 100000),
  sort_date timestamptz,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object' and octet_length(metadata::text) <= 100000),
  updated_at timestamptz not null default now()
);
alter table public.reading_archive_config enable row level security;
revoke all on public.reading_archive_config from anon,authenticated;
grant select,insert,update on public.reading_archive_config to authenticated;
drop policy if exists "Verified admin reads archive config" on public.reading_archive_config;
create policy "Verified admin reads archive config" on public.reading_archive_config for select to authenticated using ((select public.is_verified_admin()));
drop policy if exists "Verified admin inserts archive config" on public.reading_archive_config;
create policy "Verified admin inserts archive config" on public.reading_archive_config for insert to authenticated with check ((select public.is_verified_admin()));
drop policy if exists "Verified admin updates archive config" on public.reading_archive_config;
create policy "Verified admin updates archive config" on public.reading_archive_config for update to authenticated using ((select public.is_verified_admin())) with check ((select public.is_verified_admin()));
-- Do not expose hidden/deleted metadata; flags are necessary to hide built-in catalog entries.
create or replace function public.get_reading_archive_config()
returns table(entry_id text, category text, status text, sort_order integer, sort_date timestamptz, metadata jsonb)
language sql stable security definer set search_path = '' as $$
  select c.entry_id,c.category,c.status,c.sort_order,c.sort_date,
    case when c.status = 'visible' then c.metadata else '{}'::jsonb end
  from public.reading_archive_config c
  where c.status = 'visible' or c.entry_id not like 'custom:%';
$$;
revoke all on function public.get_reading_archive_config() from public;
grant execute on function public.get_reading_archive_config() to anon, authenticated;


-- Portfolio content administration. Existing static content stays the immutable default.
create table if not exists public.portfolio_content_config (
  group_key text not null check (group_key ~ '^[a-zA-Z0-9:_-]{1,120}$'),
  entry_id text not null check (entry_id ~ '^[a-zA-Z0-9:_.-]{1,180}$'),
  status text not null default 'visible' check (status in ('visible','hidden','deleted')),
  sort_order integer check (sort_order is null or sort_order between 0 and 100000),
  sort_date timestamptz,
  created boolean not null default false,
  metadata jsonb not null default '{}'::jsonb check(jsonb_typeof(metadata)='object' and octet_length(metadata::text)<=100000),
  localized jsonb not null default '{}'::jsonb check(jsonb_typeof(localized)='object' and octet_length(localized::text)<=100000),
  updated_at timestamptz not null default now(),
  primary key(group_key,entry_id)
);
alter table public.portfolio_content_config enable row level security;
revoke all on public.portfolio_content_config from anon,authenticated;
grant select,insert,update on public.portfolio_content_config to authenticated;
drop policy if exists "Verified admin reads portfolio content" on public.portfolio_content_config;
create policy "Verified admin reads portfolio content" on public.portfolio_content_config for select to authenticated using ((select public.is_verified_admin()));
drop policy if exists "Verified admin inserts portfolio content" on public.portfolio_content_config;
create policy "Verified admin inserts portfolio content" on public.portfolio_content_config for insert to authenticated with check ((select public.is_verified_admin()));
drop policy if exists "Verified admin updates portfolio content" on public.portfolio_content_config;
create policy "Verified admin updates portfolio content" on public.portfolio_content_config for update to authenticated using ((select public.is_verified_admin())) with check ((select public.is_verified_admin()));
create or replace function public.get_portfolio_content_config()
returns table(group_key text,entry_id text,status text,sort_order integer,sort_date timestamptz,created boolean,metadata jsonb,localized jsonb)
language sql stable security definer set search_path='' as $$
select c.group_key,c.entry_id,c.status,c.sort_order,c.sort_date,c.created,
case when c.status='visible' then c.metadata else '{}'::jsonb end,
case when c.status='visible' then c.localized else '{}'::jsonb end
from public.portfolio_content_config c
where c.status='visible' or not c.created;
$$;
revoke all on function public.get_portfolio_content_config() from public;
grant execute on function public.get_portfolio_content_config() to anon,authenticated;


-- Owner-authored comments and replies can only be edited by verified admin.
create or replace function public.admin_edit_own_comment(p_comment_id uuid, p_message text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  updated_row public.comments;
begin
  if auth.uid() is null or not public.is_verified_admin() then
    raise exception 'Forbidden: admin verification required' using errcode = '42501';
  end if;
  if p_comment_id is null or p_message is null or char_length(btrim(p_message)) < 1 or char_length(p_message) > 1000 then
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
revoke all on function public.admin_edit_own_comment(uuid,text) from public,anon;
grant execute on function public.admin_edit_own_comment(uuid,text) to authenticated;


-- Comment moderators: owner-managed access for pre-existing, verified Auth users.
-- Private roster; public comments contain display name and boolean badge only.
alter table public.comments add column if not exists is_moderator boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.comments'::regclass and conname = 'comments_moderator_reply_only'
  ) then
    alter table public.comments add constraint comments_moderator_reply_only check (
      not is_moderator or (not is_admin and parent_id is not null and not is_pinned and pinned_at is null)
    );
  end if;
end $$;

-- Restrictive policy is ANDed with the existing permissive visitor insert policy;
-- only the verified SECURITY DEFINER RPC below may mark an entry as moderator.
drop policy if exists "Never allow client moderator badge" on public.comments;
create policy "Never allow client moderator badge"
  on public.comments as restrictive for insert to anon, authenticated
  with check (is_moderator is false);
-- Defensive even if a permissive client UPDATE policy is ever added.
drop policy if exists "Never assign moderator badge by client update" on public.comments;
create policy "Never assign moderator badge by client update"
  on public.comments as restrictive for update to anon, authenticated
  with check (is_moderator is false);

create table if not exists public.comment_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (
    char_length(btrim(display_name)) between 1 and 80
    and lower(btrim(display_name)) not in ('developer project','admin','owner','moderator')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.comment_moderators enable row level security;
revoke all on public.comment_moderators from public, anon, authenticated;

create or replace function public.owner_list_comment_moderators()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_verified_admin() then
    raise exception 'Forbidden: owner verification required' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(
      jsonb_build_object('user_id', m.user_id, 'email', u.email, 'display_name', m.display_name)
      order by lower(m.display_name), m.user_id
    )
    from public.comment_moderators m
    join auth.users u on u.id = m.user_id
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.owner_list_comment_moderators() from public, anon;
grant execute on function public.owner_list_comment_moderators() to authenticated;

create or replace function public.owner_set_comment_moderator(p_email text, p_display_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  target_id uuid;
  clean_email text := lower(btrim(coalesce(p_email,'')));
  clean_name text := btrim(coalesce(p_display_name,''));
begin
  if auth.uid() is null or not public.is_verified_admin() then
    raise exception 'Forbidden: owner verification required' using errcode = '42501';
  end if;
  if char_length(clean_email) < 3 or char_length(clean_email) > 320
     or char_length(clean_name) not between 1 and 80
     or lower(clean_name) in ('developer project','admin','owner','moderator') then
    raise exception 'Invalid moderator email or display name' using errcode = '22023';
  end if;
  -- Existing, email-confirmed Auth account only. No account creation/invitation.
  begin
    select u.id into strict target_id
    from auth.users u
    where lower(btrim(u.email)) = clean_email
      and u.email_confirmed_at is not null;
  exception
    when no_data_found or too_many_rows then
      raise exception 'Exactly one verified Auth user must match this email' using errcode = '22023';
  end;
  if exists (select 1 from public.admin_users a where a.user_id = target_id) then
    raise exception 'An existing owner cannot be assigned as a moderator' using errcode = '22023';
  end if;
  insert into public.comment_moderators(user_id,display_name)
  values(target_id,clean_name)
  on conflict(user_id) do update set display_name=excluded.display_name, updated_at=now();
  return jsonb_build_object('user_id',target_id,'email',clean_email,'display_name',clean_name);
end;
$$;
revoke all on function public.owner_set_comment_moderator(text,text) from public, anon;
grant execute on function public.owner_set_comment_moderator(text,text) to authenticated;

create or replace function public.owner_revoke_comment_moderator(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare revoked_id uuid;
begin
  if auth.uid() is null or not public.is_verified_admin() then
    raise exception 'Forbidden: owner verification required' using errcode = '42501';
  end if;
  if p_user_id is null then
    raise exception 'Missing moderator user ID' using errcode = '22023';
  end if;
  delete from public.comment_moderators where user_id = p_user_id returning user_id into revoked_id;
  return jsonb_build_object('revoked', revoked_id is not null);
end;
$$;
revoke all on function public.owner_revoke_comment_moderator(uuid) from public, anon;
grant execute on function public.owner_revoke_comment_moderator(uuid) to authenticated;

create or replace function public.verify_moderator_status()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare canonical_name text;
begin
  if auth.uid() is not null and not public.is_verified_admin() then
    select m.display_name into canonical_name
    from public.comment_moderators m
    join auth.users u on u.id = m.user_id and u.email_confirmed_at is not null
    where m.user_id = auth.uid();
  end if;
  return jsonb_build_object('is_moderator', canonical_name is not null, 'display_name', canonical_name);
end;
$$;
revoke all on function public.verify_moderator_status() from public, anon;
grant execute on function public.verify_moderator_status() to authenticated;

create or replace function public.moderator_reply_comment(p_message text, p_parent_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  canonical_name text;
  target_row public.comments;
  root_id uuid;
  inserted_row public.comments;
begin
  if auth.uid() is null or public.is_verified_admin() then
    raise exception 'Forbidden: moderator verification required' using errcode = '42501';
  end if;
  -- Lock roster entry to serialize revocation and replies.
  select m.display_name into canonical_name
  from public.comment_moderators m
  join auth.users u on u.id = m.user_id and u.email_confirmed_at is not null
  where m.user_id = auth.uid()
  for share of m;
  if canonical_name is null then
    raise exception 'Forbidden: moderator verification required' using errcode = '42501';
  end if;
  if p_parent_id is null or p_message is null or char_length(btrim(p_message)) < 1
     or char_length(p_message) > 1000 then
    raise exception 'Invalid reply or parent comment' using errcode = '22023';
  end if;
  select * into target_row from public.comments where id = p_parent_id for share;
  if not found or target_row.is_deleted then
    raise exception 'Target comment not available' using errcode = '22023';
  end if;
  root_id := coalesce(target_row.parent_id,target_row.id);
  -- Keep the one-level threaded model and reject a deleted thread root.
  if root_id <> target_row.id then
    perform 1 from public.comments
    where id = root_id and parent_id is null and not is_deleted
    for share;
    if not found then
      raise exception 'Target comment thread not available' using errcode = '22023';
    end if;
  end if;
  insert into public.comments(parent_id, reply_to_author, is_deleted, is_admin,
    is_moderator, is_pinned, pinned_at, author_name, message, avatar_url)
  values(root_id,target_row.author_name,false,false,true,false,null,canonical_name,p_message,null)
  returning * into inserted_row;
  return jsonb_build_object('comment',to_jsonb(inserted_row),'server_now',now());
end;
$$;
revoke all on function public.moderator_reply_comment(text,uuid) from public, anon;
grant execute on function public.moderator_reply_comment(text,uuid) to authenticated;


-- One active moderator account and owner-only account-creation budget.
-- Do not modify or delete historical roles if the preflight fails.
do $$
begin
  if (select count(*) from public.comment_moderators) > 1 then
    raise exception 'Cannot enforce one moderator: existing roster contains multiple entries; owner review required';
  end if;
end $$;
create unique index if not exists comment_moderators_one_active_idx
  on public.comment_moderators ((true));

create table if not exists public.moderator_account_budget (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null,
  attempts integer not null check (attempts between 1 and 5)
);
alter table public.moderator_account_budget enable row level security;
revoke all on public.moderator_account_budget from public, anon, authenticated;

create or replace function public.owner_consume_moderator_account_budget()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  caller_id uuid := auth.uid();
  attempt_time timestamptz := clock_timestamp();
  accepted boolean;
begin
  if caller_id is null or not public.is_verified_admin() then
    raise exception 'Forbidden: owner verification required' using errcode='42501';
  end if;
  -- INSERT ... ON CONFLICT is atomic and serializes concurrent attempts on owner_id.
  insert into public.moderator_account_budget as budget(owner_id, window_started_at, attempts)
    values(caller_id, attempt_time, 1)
  on conflict(owner_id) do update
    set window_started_at = case when budget.window_started_at <= attempt_time - interval '10 minutes'
                                 then attempt_time else budget.window_started_at end,
        attempts = case when budget.window_started_at <= attempt_time - interval '10 minutes'
                        then 1 else budget.attempts + 1 end
    where budget.window_started_at <= attempt_time - interval '10 minutes' or budget.attempts < 5
  returning true into accepted;
  return coalesce(accepted,false);
end;
$$;
revoke all on function public.owner_consume_moderator_account_budget() from public, anon;
grant execute on function public.owner_consume_moderator_account_budget() to authenticated;


-- Password-only moderator login: canonical moderator profile and server-only budgets.
alter table public.comment_moderators add column if not exists avatar_url text;

create or replace function public.is_valid_moderator_avatar_url(p_url text)
returns boolean language sql immutable set search_path = '' as $$
  select p_url is null or (
    char_length(p_url) between 9 and 2048
    and p_url ~* '^https://[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]{1,5})?([/?#].*)?$'
    and p_url !~ '[[:space:][:cntrl:]<>"]'
    and strpos(p_url,chr(39))=0
    and strpos(p_url,chr(92))=0
  );
$$;
revoke all on function public.is_valid_moderator_avatar_url(text) from public,anon,authenticated;

do $$
begin
  if not exists (select 1 from pg_constraint
    where conrelid='public.comment_moderators'::regclass and conname='comment_moderators_avatar_https') then
    alter table public.comment_moderators add constraint comment_moderators_avatar_https
      check (public.is_valid_moderator_avatar_url(avatar_url));
  end if;
end $$;

create or replace function public.verify_moderator_status()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare canonical_name text; canonical_avatar text;
begin
  if auth.uid() is not null and not public.is_verified_admin() then
    select m.display_name,m.avatar_url into canonical_name,canonical_avatar
    from public.comment_moderators m
    join auth.users u on u.id=m.user_id and u.email_confirmed_at is not null
    where m.user_id=auth.uid();
  end if;
  return jsonb_build_object('is_moderator',canonical_name is not null,
    'display_name',canonical_name,'avatar_url',canonical_avatar);
end;
$$;
revoke all on function public.verify_moderator_status() from public,anon;
grant execute on function public.verify_moderator_status() to authenticated;

create or replace function public.moderator_update_own_profile(p_display_name text,p_avatar_url text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  clean_name text:=btrim(coalesce(p_display_name,''));
  clean_avatar text:=nullif(btrim(coalesce(p_avatar_url,'')),'');
  updated public.comment_moderators;
begin
  if auth.uid() is null or public.is_verified_admin() then
    raise exception 'Forbidden: moderator verification required' using errcode='42501';
  end if;
  if char_length(clean_name) not between 1 and 80
    or lower(clean_name) in ('developer project','admin','owner','moderator')
    or not public.is_valid_moderator_avatar_url(clean_avatar) then
    raise exception 'Invalid moderator display name or avatar URL' using errcode='22023';
  end if;
  update public.comment_moderators m
  set display_name=clean_name,avatar_url=clean_avatar,updated_at=now()
  where m.user_id=auth.uid() and exists (
    select 1 from auth.users u where u.id=m.user_id and u.email_confirmed_at is not null
  )
  returning m.* into updated;
  if not found then
    raise exception 'Forbidden: moderator verification required' using errcode='42501';
  end if;
  return jsonb_build_object('is_moderator',true,'display_name',updated.display_name,'avatar_url',updated.avatar_url);
end;
$$;
revoke all on function public.moderator_update_own_profile(text,text) from public,anon;
grant execute on function public.moderator_update_own_profile(text,text) to authenticated;

create or replace function public.moderator_reply_comment(p_message text,p_parent_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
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
  insert into public.comments(parent_id,reply_to_author,is_deleted,is_admin,is_moderator,is_pinned,pinned_at,author_name,message,avatar_url)
  values(root_id,target_row.author_name,false,false,true,false,null,canonical_name,p_message,canonical_avatar)
  returning * into inserted_row;
  return jsonb_build_object('comment',to_jsonb(inserted_row),'server_now',now());
end;
$$;
revoke all on function public.moderator_reply_comment(text,uuid) from public,anon;
grant execute on function public.moderator_reply_comment(text,uuid) to authenticated;

-- This RPC is accessible only to the trusted server with a service-role credential.
-- A null result means there is no exactly-one eligible confirmed moderator account.
create or replace function public.moderator_login_target()
returns text language sql stable security definer set search_path = '' as $$
  select case when count(*)=1 then min(u.email) else null end
  from public.comment_moderators m
  join auth.users u on u.id=m.user_id
  where u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
    and not exists(select 1 from public.admin_users a where a.user_id=m.user_id);
$$;
revoke all on function public.moderator_login_target() from public,anon,authenticated,service_role;
grant execute on function public.moderator_login_target() to service_role;

create table if not exists public.moderator_login_budget (
  fingerprint text primary key check (fingerprint='global' or fingerprint ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  attempts integer not null check(attempts between 0 and 30),
  updated_at timestamptz not null
);
alter table public.moderator_login_budget enable row level security;
revoke all on public.moderator_login_budget from public,anon,authenticated,service_role;
create index if not exists moderator_login_budget_updated_idx on public.moderator_login_budget(updated_at);

create or replace function public.consume_moderator_login_budget(p_fingerprint text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  attempt_time timestamptz:=clock_timestamp();
  global_row public.moderator_login_budget;
  fingerprint_row public.moderator_login_budget;
  global_count integer;
  fingerprint_count integer;
  global_window timestamptz;
  fingerprint_window timestamptz;
begin
  -- Accept only a server-generated SHA-256 lowercase hex fingerprint. No raw IP, email or password.
  if p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{64}$' then return false; end if;
  insert into public.moderator_login_budget(fingerprint,window_started_at,attempts,updated_at)
    values('global',attempt_time,0,attempt_time) on conflict(fingerprint) do nothing;
  -- Every call locks the global row first: no cross-fingerprint race or reversed lock order.
  select * into global_row from public.moderator_login_budget where fingerprint='global' for update;
  attempt_time:=clock_timestamp();
  -- Bounded per-call cleanup; never delete or replace the global lock row.
  delete from public.moderator_login_budget
    where fingerprint in (select fingerprint from public.moderator_login_budget
      where fingerprint<>'global' and updated_at<attempt_time-interval '24 hours'
      order by updated_at limit 100);
  global_window:=case when global_row.window_started_at<=attempt_time-interval '10 minutes'
    then attempt_time else global_row.window_started_at end;
  global_count:=case when global_window=attempt_time then 0 else global_row.attempts end;
  if global_count>=30 then return false; end if;
  insert into public.moderator_login_budget(fingerprint,window_started_at,attempts,updated_at)
    values(p_fingerprint,attempt_time,0,attempt_time) on conflict(fingerprint) do nothing;
  select * into fingerprint_row from public.moderator_login_budget where fingerprint=p_fingerprint for update;
  fingerprint_window:=case when fingerprint_row.window_started_at<=attempt_time-interval '10 minutes'
    then attempt_time else fingerprint_row.window_started_at end;
  fingerprint_count:=case when fingerprint_window=attempt_time then 0 else fingerprint_row.attempts end;
  if fingerprint_count>=5 then return false; end if;
  update public.moderator_login_budget set window_started_at=global_window,
    attempts=global_count+1,updated_at=attempt_time where fingerprint='global';
  update public.moderator_login_budget set window_started_at=fingerprint_window,
    attempts=fingerprint_count+1,updated_at=attempt_time where fingerprint=p_fingerprint;
  return true;
end;
$$;
revoke all on function public.consume_moderator_login_budget(text) from public,anon,authenticated,service_role;
grant execute on function public.consume_moderator_login_budget(text) to service_role;


-- Owner editing of canonical active moderator profile (no Auth account mutation).
create or replace function public.owner_list_comment_moderators()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
 if auth.uid() is null or not public.is_verified_admin() then
  raise exception 'Forbidden: owner verification required' using errcode='42501';
 end if;
 return coalesce((select jsonb_agg(jsonb_build_object(
  'user_id',m.user_id,'email',u.email,'display_name',m.display_name,'avatar_url',m.avatar_url
 ) order by lower(m.display_name),m.user_id) from public.comment_moderators m join auth.users u on u.id=m.user_id),'[]'::jsonb);
end;
$$;
revoke all on function public.owner_list_comment_moderators() from public,anon;
grant execute on function public.owner_list_comment_moderators() to authenticated;

create or replace function public.owner_update_comment_moderator(p_user_id uuid,p_display_name text,p_avatar_url text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 clean_name text:=btrim(coalesce(p_display_name,''));
 clean_avatar text:=nullif(btrim(coalesce(p_avatar_url,'')),'');
 updated public.comment_moderators;
begin
 if auth.uid() is null or not public.is_verified_admin() then
   raise exception 'Forbidden: owner verification required' using errcode='42501';
 end if;
 if p_user_id is null or char_length(clean_name) not between 1 and 80
   or lower(clean_name) in ('developer project','admin','owner','moderator')
   or not public.is_valid_moderator_avatar_url(clean_avatar) then
   raise exception 'Invalid moderator profile' using errcode='22023';
 end if;
 update public.comment_moderators m set display_name=clean_name,avatar_url=clean_avatar,updated_at=now()
 where m.user_id=p_user_id and exists(select 1 from auth.users u where u.id=m.user_id and u.email_confirmed_at is not null)
 returning m.* into updated;
 if not found then raise exception 'Active moderator not found' using errcode='42501'; end if;
 return jsonb_build_object('user_id',updated.user_id,'display_name',updated.display_name,'avatar_url',updated.avatar_url);
end;
$$;
revoke all on function public.owner_update_comment_moderator(uuid,text,text) from public,anon;
grant execute on function public.owner_update_comment_moderator(uuid,text,text) to authenticated;


-- Optional server-mediated Studio PIN login (separate from primary Auth passwords).
-- Assignment room column is shared with private_moderator_chat.sql; no existing room is rotated.
alter table public.comment_moderators
  add column if not exists private_chat_room_id uuid not null default gen_random_uuid();
create unique index if not exists comment_moderators_private_chat_room_uniq
  on public.comment_moderators(private_chat_room_id);

create table if not exists public.studio_pin_verifiers (
  role text primary key check(role in ('owner','moderator')),
  user_id uuid not null references auth.users(id) on delete cascade,
  assignment_room_id uuid,
  salt text not null check(salt ~ '^([a-f0-9]{32}|[a-f0-9]{64})$'),
  verifier text not null check(verifier ~ '^[a-f0-9]{64}$'),
  updated_at timestamptz not null default clock_timestamp(),
  check((role='owner' and assignment_room_id is null)
    or (role='moderator' and assignment_room_id is not null))
);
alter table public.studio_pin_verifiers enable row level security;
revoke all on public.studio_pin_verifiers from public,anon,authenticated,service_role;

-- No direct client/service table access. Only the service-only wrappers below use this helper.
create or replace function public.studio_pin_current_target(p_role text)
returns table(user_id uuid,email text,assignment_room_id uuid)
language sql stable security definer set search_path='' as $$
  select a.user_id,u.email::text,null::uuid
  from public.admin_users a join auth.users u on u.id=a.user_id
  where p_role='owner'
    and (select count(*) from public.admin_users)=1
    and not exists(select 1 from public.comment_moderators m where m.user_id=a.user_id)
    and u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
    and (u.banned_until is null or u.banned_until<=statement_timestamp())
    and not coalesce(u.is_anonymous,false)
  union all
  select m.user_id,u.email::text,m.private_chat_room_id
  from public.comment_moderators m join auth.users u on u.id=m.user_id
  where p_role='moderator'
    and (select count(*) from public.comment_moderators)=1
    and (select count(*) from public.admin_users)=1
    and not exists(select 1 from public.admin_users a where a.user_id=m.user_id)
    and u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
    and (u.banned_until is null or u.banned_until<=statement_timestamp())
    and not coalesce(u.is_anonymous,false);
$$;
revoke all on function public.studio_pin_current_target(text) from public,anon,authenticated,service_role;

create or replace function public.studio_pin_target(p_role text)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'user_id',t.user_id,'email',t.email,'assignment_room_id',t.assignment_room_id,
    'salt',v.salt,'verifier',v.verifier,'enabled',v.role is not null
  )
  from public.studio_pin_current_target(p_role) t
  left join public.studio_pin_verifiers v on v.role=p_role and v.user_id=t.user_id
    and v.assignment_room_id is not distinct from t.assignment_room_id;
$$;
revoke all on function public.studio_pin_target(text) from public,anon,authenticated,service_role;
grant execute on function public.studio_pin_target(text) to service_role;

-- Lock the exact active role + Auth row when setting or deleting a verifier.
-- A moderator revocation/removal must wait until the write is complete, and then invalidates it.
create or replace function public.studio_pin_lock_target(p_role text,p_user_id uuid)
returns table(user_id uuid,email text,assignment_room_id uuid)
language plpgsql security definer set search_path='' as $$
declare live record;
begin
  if p_role='owner' then
    select a.user_id,u.email::text as email,null::uuid as assignment_room_id into live
    from public.admin_users a join auth.users u on u.id=a.user_id
    where a.user_id=p_user_id and (select count(*) from public.admin_users)=1
      and not exists(select 1 from public.comment_moderators m where m.user_id=a.user_id)
      and u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
      and (u.banned_until is null or u.banned_until<=clock_timestamp())
      and not coalesce(u.is_anonymous,false)
    for share of a,u;
  elsif p_role='moderator' then
    select m.user_id,u.email::text as email,m.private_chat_room_id as assignment_room_id into live
    from public.comment_moderators m join auth.users u on u.id=m.user_id
    where m.user_id=p_user_id and (select count(*) from public.comment_moderators)=1
      and (select count(*) from public.admin_users)=1
      and not exists(select 1 from public.admin_users a where a.user_id=m.user_id)
      and u.email_confirmed_at is not null and nullif(btrim(u.email),'') is not null
      and (u.banned_until is null or u.banned_until<=clock_timestamp())
      and not coalesce(u.is_anonymous,false)
    for share of m,u;
  else raise exception 'Invalid Studio role' using errcode='22023';
  end if;
  if not found then raise exception 'Studio role unavailable' using errcode='42501'; end if;
  return query select t.user_id,t.email,t.assignment_room_id
    from public.studio_pin_current_target(p_role) t
    where t.user_id=live.user_id and t.assignment_room_id is not distinct from live.assignment_room_id;
  if not found then raise exception 'Studio assignment changed' using errcode='42501'; end if;
end;
$$;
revoke all on function public.studio_pin_lock_target(text,uuid) from public,anon,authenticated,service_role;

create or replace function public.studio_pin_set(p_role text,p_user_id uuid,p_salt text,p_verifier text,p_expected_room_id uuid default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare target record;
begin
  if p_salt is null or p_salt !~ '^([a-f0-9]{32}|[a-f0-9]{64})$'
    or p_verifier is null or p_verifier !~ '^[a-f0-9]{64}$' or p_user_id is null then
    raise exception 'Invalid Studio PIN verifier' using errcode='22023';
  end if;
  select * into target from public.studio_pin_lock_target(p_role,p_user_id);
  if target.assignment_room_id is distinct from p_expected_room_id then
    raise exception 'Studio assignment changed' using errcode='42501';
  end if;
  insert into public.studio_pin_verifiers(role,user_id,assignment_room_id,salt,verifier)
  values(p_role,target.user_id,target.assignment_room_id,p_salt,p_verifier)
  on conflict(role) do update set user_id=excluded.user_id,assignment_room_id=excluded.assignment_room_id,
    salt=excluded.salt,verifier=excluded.verifier,updated_at=clock_timestamp();
  return true;
end;
$$;
revoke all on function public.studio_pin_set(text,uuid,text,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.studio_pin_set(text,uuid,text,text,uuid) to service_role;

create or replace function public.studio_pin_delete(p_role text,p_user_id uuid,p_expected_room_id uuid default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare target record;
begin
  select * into target from public.studio_pin_lock_target(p_role,p_user_id);
  if target.assignment_room_id is distinct from p_expected_room_id then
    raise exception 'Studio assignment changed' using errcode='42501';
  end if;
  delete from public.studio_pin_verifiers v where v.role=p_role and v.user_id=target.user_id
    and v.assignment_room_id is not distinct from target.assignment_room_id;
  return true;
end;
$$;
revoke all on function public.studio_pin_delete(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.studio_pin_delete(text,uuid,uuid) to service_role;

-- Deleting/reassigning a roster entry permanently invalidates its PIN. In particular,
-- re-administering the same Auth UID in a new moderator room cannot revive the old PIN.
create or replace function public.studio_pin_invalidate_moderator_assignment()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' then
    delete from public.studio_pin_verifiers v where v.role='moderator' and v.user_id=old.user_id
      and v.assignment_room_id=old.private_chat_room_id;
    return old;
  end if;
  if old.user_id is distinct from new.user_id or old.private_chat_room_id is distinct from new.private_chat_room_id then
    delete from public.studio_pin_verifiers v where v.role='moderator' and v.user_id=old.user_id
      and v.assignment_room_id=old.private_chat_room_id;
  end if;
  return new;
end;
$$;
revoke all on function public.studio_pin_invalidate_moderator_assignment() from public,anon,authenticated,service_role;
drop trigger if exists studio_pin_moderator_assignment_changed on public.comment_moderators;
create trigger studio_pin_moderator_assignment_changed
  after delete or update of user_id,private_chat_room_id on public.comment_moderators
  for each row execute function public.studio_pin_invalidate_moderator_assignment();

create or replace function public.studio_pin_invalidate_owner_assignment()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' then
    delete from public.studio_pin_verifiers v where v.role='owner' and v.user_id=old.user_id;
    return old;
  end if;
  if old.user_id is distinct from new.user_id then
    delete from public.studio_pin_verifiers v where v.role='owner' and v.user_id=old.user_id;
  end if;
  return new;
end;
$$;
revoke all on function public.studio_pin_invalidate_owner_assignment() from public,anon,authenticated,service_role;
drop trigger if exists studio_pin_owner_assignment_changed on public.admin_users;
create trigger studio_pin_owner_assignment_changed
  after delete or update of user_id on public.admin_users
  for each row execute function public.studio_pin_invalidate_owner_assignment();

-- Dedicated role-separated PIN budget, independent of primary password sign-in.
-- No raw IP, email, PIN, password or Auth credential is stored.
create table if not exists public.studio_pin_attempt_budget (
  role text not null check(role in ('owner','moderator')),
  fingerprint text not null check(fingerprint='global' or fingerprint ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  attempts integer not null check(attempts between 0 and 10),
  locked_until timestamptz,
  updated_at timestamptz not null,
  primary key(role,fingerprint),
  check(fingerprint='global' or (attempts<=5 and locked_until is null))
);
alter table public.studio_pin_attempt_budget enable row level security;
revoke all on public.studio_pin_attempt_budget from public,anon,authenticated,service_role;
create index if not exists studio_pin_attempt_budget_prune_idx on public.studio_pin_attempt_budget(role,updated_at);

create or replace function public.studio_pin_consume(p_role text,p_fingerprint text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  now_at timestamptz:=clock_timestamp();
  g public.studio_pin_attempt_budget;
  f public.studio_pin_attempt_budget;
  g_count integer;
  f_count integer;
  f_window timestamptz;
begin
  if p_role is null or p_role not in ('owner','moderator') or
    p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{64}$' then return false; end if;
  insert into public.studio_pin_attempt_budget(role,fingerprint,window_started_at,attempts,updated_at)
    values(p_role,'global',now_at,0,now_at) on conflict(role,fingerprint) do nothing;
  select * into g from public.studio_pin_attempt_budget
    where role=p_role and fingerprint='global' for update;
  now_at:=clock_timestamp();
  delete from public.studio_pin_attempt_budget b
    where b.role=p_role and b.fingerprint in (
      select p.fingerprint from public.studio_pin_attempt_budget p
      where p.role=p_role and p.fingerprint<>'global' and p.updated_at<now_at-interval '24 hours'
      order by p.updated_at limit 100
    );
  if g.locked_until is not null and g.locked_until>now_at then return false; end if;
  g_count:=case when g.locked_until is not null and g.locked_until<=now_at then 0 else g.attempts end;
  if g_count>=10 then
    update public.studio_pin_attempt_budget set locked_until=now_at+interval '15 minutes',updated_at=now_at
      where role=p_role and fingerprint='global';
    return false;
  end if;
  insert into public.studio_pin_attempt_budget(role,fingerprint,window_started_at,attempts,updated_at)
    values(p_role,p_fingerprint,now_at,0,now_at) on conflict(role,fingerprint) do nothing;
  select * into f from public.studio_pin_attempt_budget
    where role=p_role and fingerprint=p_fingerprint for update;
  f_window:=case when f.window_started_at<=now_at-interval '10 minutes' then now_at else f.window_started_at end;
  f_count:=case when f_window=now_at then 0 else f.attempts end;
  if f_count>=5 then return false; end if;
  update public.studio_pin_attempt_budget
    set attempts=g_count+1,locked_until=case when g_count+1>=10 then now_at+interval '15 minutes' else null end,
      window_started_at=case when g_count=0 then now_at else g.window_started_at end,updated_at=now_at
    where role=p_role and fingerprint='global';
  update public.studio_pin_attempt_budget set attempts=f_count+1,window_started_at=f_window,updated_at=now_at
    where role=p_role and fingerprint=p_fingerprint;
  return true;
end;
$$;
revoke all on function public.studio_pin_consume(text,text) from public,anon,authenticated,service_role;
grant execute on function public.studio_pin_consume(text,text) to service_role;

-- The trusted server calls this only after a successful verified PIN sign-in.
-- No reset of fingerprint counters, of the other role, or of primary Auth credentials.
create or replace function public.studio_pin_success(p_role text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if p_role is null or p_role not in ('owner','moderator') then return false; end if;
  update public.studio_pin_attempt_budget set attempts=0,locked_until=null,
    window_started_at=clock_timestamp(),updated_at=clock_timestamp()
    where role=p_role and fingerprint='global';
  return true;
end;
$$;
revoke all on function public.studio_pin_success(text) from public,anon,authenticated,service_role;
grant execute on function public.studio_pin_success(text) to service_role;
