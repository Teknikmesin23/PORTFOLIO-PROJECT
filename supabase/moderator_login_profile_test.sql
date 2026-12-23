-- Rollback-only synthetic test for password-only login RPC, profile, and login budgets.
-- Refuses execution if live moderator or login budget records exist.
begin;
do $$ begin
  if exists(select 1 from public.comment_moderators) or exists(select 1 from public.moderator_login_budget) then
    raise exception 'Use empty disposable moderator/login-budget tables for this test';
  end if;
end $$;
select set_config('mod_login_test.owner_id',gen_random_uuid()::text,true),
       set_config('mod_login_test.mod_id',gen_random_uuid()::text,true),
       set_config('mod_login_test.visitor_id',gen_random_uuid()::text,true),
       set_config('mod_login_test.parent_id',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated',id::text||'@example.invalid',now(),now(),now(),'{}'::jsonb,'{}'::jsonb
from(values(current_setting('mod_login_test.owner_id')::uuid),
  (current_setting('mod_login_test.mod_id')::uuid),
  (current_setting('mod_login_test.visitor_id')::uuid)) as identities(id);
insert into public.admin_users(user_id,display_name) values(current_setting('mod_login_test.owner_id')::uuid,'Synthetic profile owner');
insert into public.comments(id,author_name,message) values(current_setting('mod_login_test.parent_id')::uuid,'Synthetic visitor','Synthetic parent');

set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('mod_login_test.owner_id'),true);
do $$ begin
  perform public.owner_set_comment_moderator(current_setting('mod_login_test.mod_id')||'@example.invalid','Synthetic Moderator');
  begin
    perform public.moderator_update_own_profile('Owner impersonating moderator',null);
    raise exception 'Owner unexpectedly used moderator profile RPC' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_login_test.visitor_id'),true);
do $$ begin
  if has_function_privilege('authenticated','public.moderator_login_target()','execute')
    or has_function_privilege('authenticated','public.consume_moderator_login_budget(text)','execute')
    or has_function_privilege('anon','public.moderator_login_target()','execute')
    or has_function_privilege('anon','public.consume_moderator_login_budget(text)','execute') then
    raise exception 'Server-only RPC exposed to client role';
  end if;
  begin
    perform public.moderator_update_own_profile('Visitor spoofing moderator',null);
    raise exception 'Visitor changed moderator profile' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.moderator_login_target();
    raise exception 'Visitor read hidden login target' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.consume_moderator_login_budget(repeat('a',64));
    raise exception 'Visitor consumed server login budget' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_login_test.mod_id'),true);
do $$ declare result jsonb; old_reply jsonb; new_reply jsonb; bad_url text;
begin
  old_reply := public.moderator_reply_comment('Synthetic old reply',current_setting('mod_login_test.parent_id')::uuid)->'comment';
  result := public.moderator_update_own_profile('Synthetic Updated','https://example.invalid/avatar.png');
  if result->>'display_name' <> 'Synthetic Updated' or result->>'avatar_url' <> 'https://example.invalid/avatar.png'
    or not coalesce((result->>'is_moderator')::boolean,false) or result ? 'user_id' or result ? 'email' then
    raise exception 'Profile canonical response or privacy invariant failed';
  end if;
  result := public.verify_moderator_status();
  if result->>'display_name' <> 'Synthetic Updated' or result->>'avatar_url' <> 'https://example.invalid/avatar.png' then
    raise exception 'Verification did not return updated canonical identity';
  end if;
  new_reply := public.moderator_reply_comment('Synthetic new reply',current_setting('mod_login_test.parent_id')::uuid)->'comment';
  if new_reply->>'author_name'<>'Synthetic Updated' or new_reply->>'avatar_url'<>'https://example.invalid/avatar.png'
    or not (new_reply->>'is_moderator')::boolean or (new_reply->>'is_admin')::boolean
    or new_reply ? 'user_id' or new_reply ? 'email' then raise exception 'Canonical reply or privacy invariant failed'; end if;
  if not exists(select 1 from public.comments c where c.id=(old_reply->>'id')::uuid
    and c.author_name='Synthetic Moderator' and c.avatar_url is null) then
    raise exception 'Historical moderator reply was rewritten';
  end if;
  foreach bad_url in array array['http://example.invalid/avatar.png','https://user@example.invalid/avatar.png','data:image/png;base64,AA','https://example.invalid/<img>'] loop
    begin
      perform public.moderator_update_own_profile('Synthetic Moderator',bad_url);
      raise exception 'Invalid avatar accepted' using errcode='P0002';
    exception when invalid_parameter_value then null;
    end;
  end loop;
  result := public.moderator_update_own_profile('Synthetic Updated',null);
  if result->>'avatar_url' is not null then raise exception 'Avatar could not be cleared'; end if;
end $$;

reset role;
set local role service_role;
do $$ declare i integer; k integer; fp text;
begin
  if public.moderator_login_target() is distinct from current_setting('mod_login_test.mod_id')||'@example.invalid' then
    raise exception 'Server-only target did not return exact roster email';
  end if;
  if public.consume_moderator_login_budget('127.0.0.1') or public.consume_moderator_login_budget('global') then
    raise exception 'Invalid/raw login fingerprint accepted';
  end if;
  for i in 1..5 loop
    if not public.consume_moderator_login_budget(repeat('a',64)) then raise exception 'Per-fingerprint budget denied attempt %',i; end if;
  end loop;
  if public.consume_moderator_login_budget(repeat('a',64)) then raise exception 'Sixth per-fingerprint attempt accepted'; end if;
  for k in 1..5 loop
    fp:=lpad(to_hex(k),64,'0');
    for i in 1..5 loop
      if not public.consume_moderator_login_budget(fp) then raise exception 'Global budget denied before thirty accepted attempts'; end if;
    end loop;
  end loop;
  if public.consume_moderator_login_budget(repeat('b',64)) then raise exception 'Thirty-first global attempt accepted'; end if;
end $$;
reset role;
update public.moderator_login_budget set window_started_at=clock_timestamp()-interval '11 minutes';
insert into public.moderator_login_budget(fingerprint,window_started_at,attempts,updated_at)
values(repeat('c',64),clock_timestamp()-interval '25 hours',1,clock_timestamp()-interval '25 hours');
set local role service_role;
do $$ begin
  if not public.consume_moderator_login_budget(repeat('a',64)) then raise exception 'Expired budgets did not reset'; end if;
end $$;
reset role;
do $$ begin
  if exists(select 1 from public.moderator_login_budget where fingerprint=repeat('c',64)) then
    raise exception 'Expired fingerprint was not pruned';
  end if;
  if (select attempts from public.moderator_login_budget where fingerprint='global')<>1
    or (select attempts from public.moderator_login_budget where fingerprint=repeat('a',64))<>1 then
    raise exception 'Reset budget counters incorrect';
  end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('mod_login_test.owner_id'),true);
select public.owner_revoke_comment_moderator(current_setting('mod_login_test.mod_id')::uuid);
select set_config('request.jwt.claim.sub',current_setting('mod_login_test.mod_id'),true);
do $$ begin
  if (public.verify_moderator_status()->>'is_moderator')::boolean then raise exception 'Revoked role still verified'; end if;
  begin
    perform public.moderator_update_own_profile('Revoked profile update',null);
    raise exception 'Revoked moderator changed profile' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set local role service_role;
do $$ begin
  if public.moderator_login_target() is not null then raise exception 'Revoked login target still available'; end if;
end $$;
reset role;
rollback;
