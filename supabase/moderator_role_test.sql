-- Run ONLY in a disposable SQL session after applying the moderator migration.
-- Every identity, grant and comment is synthetic and rolled back. No real account changes.
begin;
select set_config('mod_test.owner_id',gen_random_uuid()::text,true),
       set_config('mod_test.mod_id',gen_random_uuid()::text,true),
       set_config('mod_test.visitor_id',gen_random_uuid()::text,true),
       set_config('mod_test.unverified_id',gen_random_uuid()::text,true),
       set_config('mod_test.parent_id',gen_random_uuid()::text,true),
       set_config('mod_test.deleted_id',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated',id::text || '@example.invalid',confirmed,now(),now(),'{}'::jsonb,'{}'::jsonb
from (values
  (current_setting('mod_test.owner_id')::uuid,now()),
  (current_setting('mod_test.mod_id')::uuid,now()),
  (current_setting('mod_test.visitor_id')::uuid,now()),
  (current_setting('mod_test.unverified_id')::uuid,null::timestamptz)
) as identities(id,confirmed);
insert into public.admin_users(user_id,display_name)
values(current_setting('mod_test.owner_id')::uuid,'Temporary role test owner');
insert into public.comments(id,author_name,message,is_deleted)
values(current_setting('mod_test.parent_id')::uuid,'Synthetic visitor','Synthetic parent',false),
      (current_setting('mod_test.deleted_id')::uuid,'[deleted]','',true);

set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('mod_test.owner_id'),true);
do $$
declare result jsonb;
begin
  if not public.is_verified_admin() then raise exception 'Owner verification failed'; end if;
  result := public.owner_set_comment_moderator(current_setting('mod_test.mod_id') || '@example.invalid','Synthetic Moderator');
  if result->>'user_id' <> current_setting('mod_test.mod_id') then raise exception 'Incorrect roster result'; end if;
  if not exists(select 1 from jsonb_array_elements(public.owner_list_comment_moderators()) entry
    where entry->>'user_id' = current_setting('mod_test.mod_id')) then
    raise exception 'Owner cannot see synthetic roster';
  end if;
  begin
    perform public.owner_set_comment_moderator(current_setting('mod_test.unverified_id') || '@example.invalid','Unverified');
    raise exception 'Unverified user was granted moderator' using errcode='P0002';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.owner_set_comment_moderator(current_setting('mod_test.owner_id') || '@example.invalid','Invalid Owner');
    raise exception 'Owner unexpectedly allowed moderator grant' using errcode='P0002';
  exception when invalid_parameter_value then null;
  end;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_test.visitor_id'),true);
do $$
begin
  if (public.verify_moderator_status()->>'is_moderator')::boolean then raise exception 'Visitor has moderator role'; end if;
  begin
    perform public.owner_list_comment_moderators();
    raise exception 'Visitor accessed private roster' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.owner_set_comment_moderator(current_setting('mod_test.visitor_id') || '@example.invalid','Invalid escalation');
    raise exception 'Visitor changed role' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.moderator_reply_comment('Unauthorized reply',current_setting('mod_test.parent_id')::uuid);
    raise exception 'Visitor sent moderator reply' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.comments(parent_id,author_name,message,is_moderator)
    values(current_setting('mod_test.parent_id')::uuid,'Spoofed Moderator','Spoofed reply',true);
    raise exception 'Visitor spoofed moderator badge' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform user_id from public.comment_moderators;
    raise exception 'Visitor read private roster table' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_test.mod_id'),true);
do $$
declare result jsonb; child jsonb;
begin
  result := public.verify_moderator_status();
  if result->>'display_name' <> 'Synthetic Moderator'
    or not coalesce((result->>'is_moderator')::boolean,false) or public.is_verified_admin() then
    raise exception 'Moderator verification/owner boundary failed';
  end if;
  result := public.moderator_reply_comment('Synthetic moderator reply',current_setting('mod_test.parent_id')::uuid);
  child := result->'comment';
  if child->>'author_name' <> 'Synthetic Moderator' or child->>'parent_id' <> current_setting('mod_test.parent_id')
     or not coalesce((child->>'is_moderator')::boolean,false)
     or coalesce((child->>'is_admin')::boolean,true)
     or child ? 'user_id' or child ? 'email' or result ? 'owner_token' then
    raise exception 'Moderator reply identity/public data boundary failed';
  end if;
  perform set_config('mod_test.reply_id',child->>'id',true);
  result := public.moderator_reply_comment('Nested synthetic reply',(child->>'id')::uuid);
  if result->'comment'->>'parent_id' <> current_setting('mod_test.parent_id') then raise exception 'Nested reply not flattened'; end if;
  begin
    perform public.moderator_reply_comment('Deleted parent reply',current_setting('mod_test.deleted_id')::uuid);
    raise exception 'Reply accepted for deleted parent' using errcode='P0002';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.moderator_reply_comment('Top level reply',null);
    raise exception 'Moderator posted top-level privileged comment' using errcode='P0002';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.admin_create_comment('Forbidden owner post',null,null);
    raise exception 'Moderator posted as admin' using errcode='P0002';
  exception when raise_exception then
    if sqlerrm not like 'Forbidden:%' then raise; end if;
  end;
  begin
    perform public.owner_revoke_comment_moderator(current_setting('mod_test.mod_id')::uuid);
    raise exception 'Moderator modified roster' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_test.owner_id'),true);
do $$ begin
  if not (public.owner_revoke_comment_moderator(current_setting('mod_test.mod_id')::uuid)->>'revoked')::boolean then
    raise exception 'Owner revoke failed';
  end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('mod_test.mod_id'),true);
do $$ begin
  if (public.verify_moderator_status()->>'is_moderator')::boolean then raise exception 'Revoked moderator retained role'; end if;
  begin
    perform public.moderator_reply_comment('Revoked reply',current_setting('mod_test.parent_id')::uuid);
    raise exception 'Revoked moderator sent reply' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  if not exists(select 1 from public.comments
    where id=current_setting('mod_test.reply_id')::uuid and is_moderator and not is_admin) then
    raise exception 'Historical moderator reply disappeared on revocation';
  end if;
end $$;
reset role;
rollback;
