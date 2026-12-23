-- Follow-up: role limits now count characters instead of words. Existing comments are untouched.
-- Reuse the already installed trigger and preserve all permissions and RPCs.
begin;
create or replace function public.enforce_public_comment_word_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  max_characters integer;
begin
  if tg_op = 'UPDATE' then
    if new.message is not distinct from old.message then return new; end if;
  end if;
  max_characters := case when new.is_admin or new.is_moderator then 300 else 150 end;
  if pg_catalog.char_length(coalesce(new.message,'')) > max_characters then
    raise exception 'Public comment exceeds character limit' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_public_comment_word_limit() from public, anon, authenticated;
commit;
