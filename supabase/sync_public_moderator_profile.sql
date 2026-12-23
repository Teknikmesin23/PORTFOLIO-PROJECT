-- Keep already-published comments for the active moderator in sync with their public profile.
-- Identity is determined solely by the private authorship mapping, never display name.
create or replace function private_moderator_chat_internal.sync_public_moderator_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id then return new; end if;
  update public.comments c
    set author_name = new.display_name, avatar_url = new.avatar_url
    from private_moderator_chat_internal.comment_authorship a
    where a.comment_id=c.id and a.author_user_id=new.user_id
      and c.is_moderator is true and c.is_admin is false and c.is_deleted is false
      and (c.author_name is distinct from new.display_name or c.avatar_url is distinct from new.avatar_url);
  return new;
end;
$$;
revoke all on function private_moderator_chat_internal.sync_public_moderator_profile() from public, anon, authenticated;
create or replace trigger studio_sync_public_moderator_profile
after update of display_name, avatar_url on public.comment_moderators
for each row when (old.display_name is distinct from new.display_name or old.avatar_url is distinct from new.avatar_url)
execute function private_moderator_chat_internal.sync_public_moderator_profile();
-- Backfill only active mapped, non-deleted moderator authors, not visitors or admin.
update public.comments c
set author_name=m.display_name, avatar_url=m.avatar_url
from private_moderator_chat_internal.comment_authorship a
join public.comment_moderators m on m.user_id=a.author_user_id
where a.comment_id=c.id and c.is_moderator is true and c.is_admin is false and c.is_deleted is false
and (c.author_name is distinct from m.display_name or c.avatar_url is distinct from m.avatar_url);
