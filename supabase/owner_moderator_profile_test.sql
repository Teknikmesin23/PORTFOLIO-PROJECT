-- Rollback-only owner profile editor test. Requires empty roster.
begin;
do $$ begin if exists(select 1 from public.comment_moderators) then raise exception 'Empty roster required';end if;end $$;
select set_config('prof_test.owner',gen_random_uuid()::text,true),set_config('prof_test.mod',gen_random_uuid()::text,true),set_config('prof_test.visitor',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select v,'authenticated','authenticated',v::text||'@example.invalid',now(),now(),now(),'{}'::jsonb,'{}'::jsonb from (values(current_setting('prof_test.owner')::uuid),(current_setting('prof_test.mod')::uuid),(current_setting('prof_test.visitor')::uuid)) ids(v);
insert into public.admin_users(user_id,display_name) values(current_setting('prof_test.owner')::uuid,'Synthetic owner test');
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('prof_test.owner'),true);
do $$ declare row_result jsonb; roster jsonb;begin
 perform public.owner_set_comment_moderator(current_setting('prof_test.mod')||'@example.invalid','Synthetic Mod');
 row_result:=public.owner_update_comment_moderator(current_setting('prof_test.mod')::uuid,'Synthetic Updated','https://example.invalid/avatar.png');
 roster:=public.owner_list_comment_moderators();
 if row_result->>'display_name'<>'Synthetic Updated' or roster->0->>'avatar_url'<>'https://example.invalid/avatar.png' then raise exception 'Owner update failed';end if;
 begin perform public.owner_update_comment_moderator(current_setting('prof_test.mod')::uuid,'Synthetic Bad','javascript:alert(1)');raise exception 'Unsafe URL accepted' using errcode='P0002';exception when invalid_parameter_value then null;end;
end $$;
select set_config('request.jwt.claim.sub',current_setting('prof_test.mod'),true);
do $$ begin
 if public.verify_moderator_status()->>'display_name'<>'Synthetic Updated' then raise exception 'Canonical profile not updated';end if;
 begin perform public.owner_update_comment_moderator(current_setting('prof_test.mod')::uuid,'Synthetic Escalation',null);raise exception 'Moderator used owner edit' using errcode='P0002';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub',current_setting('prof_test.visitor'),true);
do $$ begin
 begin perform public.owner_update_comment_moderator(current_setting('prof_test.mod')::uuid,'Synthetic Escalation',null);raise exception 'Visitor used owner edit' using errcode='P0002';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
