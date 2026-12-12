-- Supabase Setup SQL for project: daffa-zain-portfolio
-- Run this script once in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Visitor Comments & Threaded Replies Table
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.comments(id) on delete cascade,
  reply_to_author text,
  author_name text not null,
  message text not null,
  avatar_url text,
  reactions jsonb not null default '{"like": 0, "love": 0, "party": 0}'::jsonb,
  created_at timestamptz not null default now(),
  constraint comments_author_name_length check (
    char_length(btrim(author_name)) between 1 and 80
  ),
  constraint comments_message_length check (
    char_length(btrim(message)) >= 1 and char_length(message) <= 1000
  ),
  constraint comments_avatar_url_check check (
    avatar_url is null or avatar_url ~* '^https?://'
  )
);

-- Safe idempotent upgrade for existing projects already running public.comments
alter table public.comments
  add column if not exists parent_id uuid references public.comments(id) on delete cascade;

alter table public.comments
  add column if not exists reply_to_author text;

alter table public.comments
  drop constraint if exists comments_reply_to_author_length;
alter table public.comments
  add constraint comments_reply_to_author_length check (
    reply_to_author is null or char_length(btrim(reply_to_author)) between 1 and 80
  );

alter table public.comments
  drop constraint if exists comments_no_self_reply;
alter table public.comments
  add constraint comments_no_self_reply check (
    parent_id is null or parent_id <> id
  );

create index if not exists comments_created_at_idx
  on public.comments (created_at desc);

create index if not exists comments_parent_created_idx
  on public.comments (parent_id, created_at asc);

-- 2. Row Level Security (Public Guestbook without Login)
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
    char_length(btrim(author_name)) between 1 and 80
    and char_length(btrim(message)) >= 1
    and char_length(message) <= 1000
    and (reply_to_author is null or char_length(btrim(reply_to_author)) between 1 and 80)
  );

-- 3. Atomic Reaction Toggle RPC (prevents concurrent overwrite races)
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
begin
  if reaction_key not in ('like', 'love', 'party') then
    raise exception 'Invalid reaction key: %', reaction_key;
  end if;

  if delta not in (-1, 1) then
    raise exception 'Invalid reaction delta: %', delta;
  end if;

  select coalesce((reactions ->> reaction_key)::integer, 0)
    into current_count
    from public.comments
    where id = target_comment_id
    for update;

  if not found then
    raise exception 'Comment not found: %', target_comment_id;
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

-- 4. Enable Realtime Publication for live cross-browser updates
alter table public.comments replica identity full;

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
end $$;

-- 5. Storage Bucket for Optional Visitor Profile Photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'comment-avatars',
  'comment-avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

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
