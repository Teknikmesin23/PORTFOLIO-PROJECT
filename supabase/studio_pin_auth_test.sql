-- Rollback-only synthetic test. Requires a disposable database with no real owner/moderator/PIN/budget rows.
-- The verifier contents are fake hex, NOT a real PIN, HMAC, password or credential.
begin;
do $$ begin
  if exists(select 1 from public.admin_users) or exists(select 1 from public.comment_moderators)
    or exists(select 1 from public.studio_pin_verifiers) or exists(select 1 from public.studio_pin_attempt_budget) then
    raise exception 'Studio PIN test requires empty disposable owner/moderator/PIN tables';
  end if;
end $$;
select set_config('pin_test.owner_id',gen_random_uuid()::text,true),
       set_config('pin_test.mod_id',gen_random_uuid()::text,true),
       set_config('pin_test.visitor_id',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated',id::text||'@example.invalid',now(),now(),now(),'{}'::jsonb,'{}'::jsonb
from(values(current_setting('pin_test.owner_id')::uuid),
  (current_setting('pin_test.mod_id')::uuid),
  (current_setting('pin_test.visitor_id')::uuid)) as ids(id);
insert into public.admin_users(user_id,display_name)
values(current_setting('pin_test.owner_id')::uuid,'Synthetic Studio owner');
insert into public.comment_moderators(user_id,display_name)
values(current_setting('pin_test.mod_id')::uuid,'Synthetic Studio moderator');

set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('pin_test.visitor_id'),true);
do $$ begin
  if has_function_privilege('authenticated','public.studio_pin_target(text)','EXECUTE')
    or has_function_privilege('authenticated','public.studio_pin_set(text,uuid,text,text,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.studio_pin_delete(text,uuid,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.studio_pin_consume(text,text)','EXECUTE')
    or has_function_privilege('authenticated','public.studio_pin_success(text)','EXECUTE')
    or has_function_privilege('anon','public.studio_pin_target(text)','EXECUTE')
    or has_function_privilege('anon','public.studio_pin_consume(text,text)','EXECUTE')
    or has_function_privilege('service_role','public.studio_pin_current_target(text)','EXECUTE')
    or has_function_privilege('service_role','public.studio_pin_lock_target(text,uuid)','EXECUTE')
    or has_table_privilege('authenticated','public.studio_pin_verifiers','SELECT')
    or has_table_privilege('service_role','public.studio_pin_verifiers','SELECT') then
    raise exception 'Studio PIN role/table ACL mismatch';
  end if;
  begin perform public.studio_pin_target('owner');
    raise exception 'Visitor read private PIN target' using errcode='P0002';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
set local role service_role;
do $$ declare t jsonb;
begin
  t:=public.studio_pin_target('owner');
  if t->>'user_id' is distinct from current_setting('pin_test.owner_id')
    or t->>'email' is distinct from current_setting('pin_test.owner_id')||'@example.invalid'
    or (t->>'enabled')::boolean or t->>'salt' is not null or t->>'verifier' is not null
    or t->>'assignment_room_id' is not null then raise exception 'Owner target incorrect'; end if;
  t:=public.studio_pin_target('moderator');
  if t->>'user_id' is distinct from current_setting('pin_test.mod_id')
    or t->>'assignment_room_id' is null or (t->>'enabled')::boolean then
    raise exception 'Moderator target incorrect'; end if;
  perform set_config('pin_test.old_room',t->>'assignment_room_id',true);
  if public.studio_pin_target('visitor') is not null then raise exception 'Unknown role resolved'; end if;
  begin perform public.studio_pin_set('owner',current_setting('pin_test.visitor_id')::uuid,repeat('a',32),repeat('b',64));
    raise exception 'PIN assigned to wrong role/user' using errcode='P0002';
  exception when insufficient_privilege then null; end;
  begin perform public.studio_pin_set('owner',current_setting('pin_test.owner_id')::uuid,'123456','123456');
    raise exception 'Raw PIN-like invalid verifier accepted' using errcode='P0002';
  exception when invalid_parameter_value then null; end;
  perform public.studio_pin_set('owner',current_setting('pin_test.owner_id')::uuid,repeat('a',32),repeat('b',64));
  perform public.studio_pin_set('moderator',current_setting('pin_test.mod_id')::uuid,repeat('c',64),repeat('d',64),current_setting('pin_test.old_room')::uuid);
  t:=public.studio_pin_target('owner');
  if not (t->>'enabled')::boolean or t->>'salt'<>repeat('a',32) or t->>'verifier'<>repeat('b',64) then
    raise exception 'Owner PIN verifier mismatch'; end if;
  t:=public.studio_pin_target('moderator');
  if not (t->>'enabled')::boolean or t->>'salt'<>repeat('c',64) or t->>'verifier'<>repeat('d',64)
    or t->>'assignment_room_id'<>current_setting('pin_test.old_room') then raise exception 'Moderator PIN binding mismatch'; end if;
end $$;

-- Owner revokes then re-grants the same synthetic Auth UID, which must rotate the room and invalidate PIN.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('pin_test.owner_id'),true);
select public.owner_revoke_comment_moderator(current_setting('pin_test.mod_id')::uuid);
select public.owner_set_comment_moderator(current_setting('pin_test.mod_id')||'@example.invalid','Synthetic Reassigned');
reset role;
set local role service_role;
do $$ declare t jsonb; i integer;
begin
  t:=public.studio_pin_target('moderator');
  if t->>'assignment_room_id' is null or t->>'assignment_room_id'=current_setting('pin_test.old_room')
    or (t->>'enabled')::boolean or t->>'verifier' is not null then raise exception 'Old moderator PIN revived after reassignment'; end if;
  if not (public.studio_pin_target('owner')->>'enabled')::boolean then raise exception 'Moderator revocation removed owner PIN'; end if;
  begin perform public.studio_pin_set('moderator',current_setting('pin_test.mod_id')::uuid,repeat('e',32),repeat('f',64),current_setting('pin_test.old_room')::uuid);
    raise exception 'Stale room permitted PIN enrollment' using errcode='P0002';
  exception when insufficient_privilege then null; end;
  perform public.studio_pin_set('moderator',current_setting('pin_test.mod_id')::uuid,repeat('e',32),repeat('f',64),(t->>'assignment_room_id')::uuid);
  begin perform public.studio_pin_delete('moderator',current_setting('pin_test.mod_id')::uuid,current_setting('pin_test.old_room')::uuid);
    raise exception 'Stale room permitted PIN removal' using errcode='P0002';
  exception when insufficient_privilege then null; end;
  perform public.studio_pin_delete('moderator',current_setting('pin_test.mod_id')::uuid,(t->>'assignment_room_id')::uuid);
  if (public.studio_pin_target('moderator')->>'enabled')::boolean then raise exception 'PIN deletion failed'; end if;
  if public.studio_pin_consume('owner','127.0.0.1') or public.studio_pin_consume('owner','global')
    or public.studio_pin_consume('visitor',repeat('a',64)) then raise exception 'Invalid fingerprint/role accepted'; end if;
  for i in 1..5 loop
    if not public.studio_pin_consume('owner',repeat('a',64)) then raise exception 'Owner fingerprint denied early'; end if;
  end loop;
  if public.studio_pin_consume('owner',repeat('a',64)) then raise exception 'Sixth fingerprint attempt accepted'; end if;
  for i in 1..5 loop
    if not public.studio_pin_consume('owner',repeat('b',64)) then raise exception 'Owner global denied early'; end if;
  end loop;
  if public.studio_pin_consume('owner',repeat('c',64)) then raise exception 'Eleventh global attempt accepted'; end if;
  if not public.studio_pin_consume('moderator',repeat('a',64)) then raise exception 'Owner budget locked moderator role'; end if;
  perform public.studio_pin_success('moderator');
  if public.studio_pin_consume('owner',repeat('c',64)) then raise exception 'Moderator success unlocked owner role'; end if;
  perform public.studio_pin_success('owner');
  if public.studio_pin_consume('owner',repeat('a',64)) then raise exception 'Success reset fingerprint counter'; end if;
  if not public.studio_pin_consume('owner',repeat('c',64)) then raise exception 'Owner success did not reset global budget'; end if;
  for i in 1..4 loop perform public.studio_pin_consume('owner',repeat('c',64)); end loop;
  for i in 1..5 loop perform public.studio_pin_consume('owner',repeat('d',64)); end loop;
  if public.studio_pin_consume('owner',repeat('e',64)) then raise exception 'Temporary lock not enforced'; end if;
end $$;
reset role;
do $$ begin
  if not exists(select 1 from public.studio_pin_attempt_budget where role='owner' and fingerprint='global'
    and attempts=10 and locked_until>clock_timestamp()+interval '14 minutes') then
    raise exception 'Global lock duration/attempt count incorrect';
  end if;
end $$;
-- Simulate only synthetic budget expiration and bounded cleanup.
update public.studio_pin_attempt_budget set locked_until=clock_timestamp()-interval '1 minute'
where role='owner' and fingerprint='global';
update public.studio_pin_attempt_budget set window_started_at=clock_timestamp()-interval '11 minutes'
where role='owner' and fingerprint=repeat('a',64);
insert into public.studio_pin_attempt_budget(role,fingerprint,window_started_at,attempts,updated_at)
values('owner',repeat('f',64),clock_timestamp()-interval '25 hours',1,clock_timestamp()-interval '25 hours');
set local role service_role;
do $$ begin
  if not public.studio_pin_consume('owner',repeat('a',64)) then raise exception 'Expired owner lock/window did not reset'; end if;
end $$;
reset role;
do $$ begin
  if exists(select 1 from public.studio_pin_attempt_budget where role='owner' and fingerprint=repeat('f',64)) then
    raise exception 'Expired fingerprint not pruned';
  end if;
  if (select attempts from public.studio_pin_attempt_budget where role='owner' and fingerprint='global')<>1
    or (select attempts from public.studio_pin_attempt_budget where role='owner' and fingerprint=repeat('a',64))<>1 then
    raise exception 'Expired window did not reset counters';
  end if;
end $$;
-- Owner removal/reassignment must also not revive a previously configured PIN.
delete from public.admin_users where user_id=current_setting('pin_test.owner_id')::uuid;
insert into public.admin_users(user_id,display_name)
values(current_setting('pin_test.owner_id')::uuid,'Synthetic Reassigned Owner');
set local role service_role;
do $$ begin
  if (public.studio_pin_target('owner')->>'enabled')::boolean then raise exception 'Old owner PIN revived'; end if;
end $$;
reset role;
rollback;
