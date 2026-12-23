-- Disposable database only. Apply dependencies and moderator_onboarding.sql first.
-- Synthetic users and generic transparent PNG; no delivery and rollback all rows.
begin;
do $$ begin
 if exists(select 1 from public.admin_users) or exists(select 1 from public.comment_moderators)
   or exists(select 1 from private_moderator_chat_internal.onboarding_agreements) then
  raise exception 'Use an empty disposable database';
 end if;
 if has_function_privilege('anon','public.moderator_onboarding_owner_state()','EXECUTE')
  or has_function_privilege('authenticated','public.moderator_onboarding_provision_ready(uuid,uuid,int)','EXECUTE')
  or has_function_privilege('authenticated','public.moderator_onboarding_provision_bind(uuid,uuid,int,uuid,text,text,text)','EXECUTE')
  or has_table_privilege('anon','private_moderator_chat_internal.onboarding_invites','SELECT')
  or has_table_privilege('authenticated','private_moderator_chat_internal.onboarding_versions','SELECT')
  or has_table_privilege('service_role','private_moderator_chat_internal.onboarding_agreements','INSERT') then
  raise exception 'Onboarding role/table ACL mismatch';
 end if;
end $$;
select set_config('fixture.owner','50000000-0000-4000-8000-000000000001',true),
       set_config('fixture.mod','50000000-0000-4000-8000-000000000002',true),
       set_config('fixture.visitor','50000000-0000-4000-8000-000000000003',true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated',id::text||'@example.invalid',now(),now(),now(),'{}','{}'
from (values(current_setting('fixture.owner')::uuid),(current_setting('fixture.visitor')::uuid)) t(id);
insert into public.admin_users(user_id,display_name) values(current_setting('fixture.owner')::uuid,'Fixture owner');
select set_config('fixture.draft','{"owner_name":"Fixture owner","owner_display_name":"Fixture alias","owner_domicile":"Fixture domicile","place":"Fixture place","agreement_date":"2026-12-22","term_type":"days","term_days":7,"purpose":"Fixture purpose","scope":"Fixture scope","rights_obligations":"Fixture rights","conduct":"Fixture conduct","confidentiality":"Fixture confidentiality","compensation":"","termination":"Fixture termination","closing":"Fixture closing","additional_terms":""}',true),
 set_config('fixture.candidate','{"full_name":"Fixture candidate","display_name":"Fixture user","domicile":"Fixture candidate domicile"}',true),
 set_config('fixture.png','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2S8AAAAASUVORK5CYII=',true);
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('fixture.visitor'),true),
 set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('fixture.visitor'),'role','authenticated')::text,true);
do $$ begin
 begin perform public.moderator_onboarding_owner_state();
  raise exception 'Visitor read private owner state'; exception when insufficient_privilege then null; end;
 if public.moderator_onboarding_moderator_state() is not null then raise exception 'Visitor read moderator state'; end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('fixture.owner'),true),
 set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('fixture.owner'),'role','authenticated')::text,true);
do $$ declare a jsonb; i jsonb; j jsonb;
begin
 a:=public.moderator_onboarding_owner_save(null,0,current_setting('fixture.draft')::jsonb);
 if a->>'document_number' !~ '^DZ-MOD/[0-9]{4}/[0-9]{2}/[A-Z0-9]{6}$'
  or a->>'status'<>'draft' or a->>'revision'<>'1' then raise exception 'Bad initial contract'; end if;
 perform set_config('fixture.agreement',a->>'id',true); perform set_config('fixture.doc',a->>'document_number',true);
 begin perform public.moderator_onboarding_owner_sign((a->>'id')::uuid,1,true,current_setting('fixture.png'));
  raise exception 'Owner signed before candidate'; exception when invalid_parameter_value then null; end;
 i:=public.moderator_onboarding_owner_invite((a->>'id')::uuid,1);
 j:=public.moderator_onboarding_owner_invite((a->>'id')::uuid,1);
 if j->>'token' !~ '^[a-f0-9]{64}$' or j->>'token'=i->>'token'
  or public.moderator_onboarding_candidate_state(i->>'token') is not null then raise exception 'Invite rotation failed'; end if;
 perform set_config('fixture.invite',j->>'token',true);
end $$;
reset role;
set local role service_role;
do $$ begin
 begin perform public.moderator_onboarding_provision_ready(current_setting('fixture.owner')::uuid,
  current_setting('fixture.agreement')::uuid,1);
  raise exception 'Unsigned contract eligible for provisioning'; exception when invalid_parameter_value then null; end;
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ declare a jsonb; t text:=current_setting('fixture.invite'); c jsonb:=current_setting('fixture.candidate')::jsonb;
begin
 a:=public.moderator_onboarding_candidate_state(t);
 if a->>'status'<>'awaiting_candidate' or a?'owner_signature' or a?'candidate' then raise exception 'Bad candidate visibility'; end if;
 begin perform public.moderator_onboarding_candidate_submit(t,1,c,false,current_setting('fixture.png'));
  raise exception 'Implicit candidate signature accepted'; exception when insufficient_privilege then null; end;
 begin perform public.moderator_onboarding_candidate_submit(t,1,c||'{"email":"unrequested@example.invalid"}',true,current_setting('fixture.png'));
  raise exception 'Unexpected PII accepted'; exception when invalid_parameter_value then null; end;
 a:=public.moderator_onboarding_candidate_submit(t,1,c,true,current_setting('fixture.png'));
 if a->>'status'<>'candidate_signed' or a#>>'{candidate_signature,revision}'<>'1' then raise exception 'Candidate signature not stored'; end if;
 if public.moderator_onboarding_candidate_state(t) is not null then raise exception 'Used token remains readable'; end if;
 begin perform public.moderator_onboarding_candidate_submit(t,1,c,true,current_setting('fixture.png'));
  raise exception 'Used token accepted again'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('fixture.owner'),true),
 set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('fixture.owner'),'role','authenticated')::text,true);
do $$ declare a jsonb; id uuid:=current_setting('fixture.agreement')::uuid;
begin
 a:=public.moderator_onboarding_owner_save(id,1,current_setting('fixture.draft')::jsonb||'{"purpose":"Revised purpose"}');
 if a->>'document_number'<>current_setting('fixture.doc') or a->>'revision'<>'2'
  or a->>'candidate_signature' is not null then raise exception 'Revision did not isolate prior signature'; end if;
 a:=public.moderator_onboarding_owner_version(id,1);
 if a#>>'{draft,purpose}'<>'Fixture purpose' or a#>>'{candidate_signature,revision}'<>'1' then raise exception 'Prior revision mutated'; end if;
 a:=public.moderator_onboarding_owner_invite(id,2);
 perform set_config('fixture.invite2',a->>'token',true);
end $$;
reset role;
update private_moderator_chat_internal.onboarding_invites set expires_at=clock_timestamp()-interval '1 minute'
where agreement_id=current_setting('fixture.agreement')::uuid;
set local role anon;
do $$ begin
 if public.moderator_onboarding_candidate_state(current_setting('fixture.invite2')) is not null then raise exception 'Expired token visible'; end if;
 begin perform public.moderator_onboarding_candidate_submit(current_setting('fixture.invite2'),2,
  current_setting('fixture.candidate')::jsonb,true,current_setting('fixture.png'));
  raise exception 'Expired token accepted'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('fixture.invite2',public.moderator_onboarding_owner_invite(current_setting('fixture.agreement')::uuid,2)->>'token',true);
reset role;
set local role anon;
select public.moderator_onboarding_candidate_submit(current_setting('fixture.invite2'),2,current_setting('fixture.candidate')::jsonb,true,current_setting('fixture.png'))->>'status';
reset role;
set local role authenticated;
do $$ declare a jsonb;
begin
 a:=public.moderator_onboarding_owner_sign(current_setting('fixture.agreement')::uuid,2,true,current_setting('fixture.png'));
 if a->>'status'<>'signed' or a->>'activated_at' is not null or a->>'remaining_seconds' is not null then
  raise exception 'Countdown began before activation'; end if;
end $$;
reset role;
update private_moderator_chat_internal.onboarding_rollout set enforce_roster_gate=true where singleton;
do $$ begin
 begin insert into public.comment_moderators(user_id,display_name) values(current_setting('fixture.visitor')::uuid,'Fixture visitor');
  raise exception 'Enforced legacy roster path accepted unsigned moderator'; exception when insufficient_privilege then null; end;
end $$;
set local role service_role;
do $$ declare a jsonb;
begin
 a:=public.moderator_onboarding_provision_ready(current_setting('fixture.owner')::uuid,current_setting('fixture.agreement')::uuid,2);
 if a->>'room_id' is null or a->>'already_bound'<>'false' then raise exception 'Bad provisioning preflight'; end if;
 perform set_config('fixture.email',a->>'technical_email',true);
 perform set_config('fixture.room',a->>'room_id',true);
end $$;
reset role;
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
values(current_setting('fixture.mod')::uuid,'authenticated','authenticated',current_setting('fixture.email'),now(),now(),now(),
 jsonb_build_object('onboarding_agreement_id',current_setting('fixture.agreement')),'{}');
-- A forced PIN write failure must roll back the roster insert and agreement clock.
alter table public.studio_pin_verifiers add constraint fixture_force_pin_failure check(verifier<>repeat('f',64));
set local role service_role;
do $$ declare r jsonb; again jsonb; own uuid:=current_setting('fixture.owner')::uuid;
 id uuid:=current_setting('fixture.agreement')::uuid; m uuid:=current_setting('fixture.mod')::uuid;
begin
 begin perform public.moderator_onboarding_provision_bind(own,id,2,m,'Wrong signed name',repeat('a',32),repeat('b',64));
  raise exception 'Mismatched candidate accepted'; exception when invalid_parameter_value then null; end;
 begin perform public.moderator_onboarding_provision_bind(own,id,2,current_setting('fixture.visitor')::uuid,
  'Fixture user',repeat('a',32),repeat('b',64));
  raise exception 'Wrong Auth UID accepted'; exception when insufficient_privilege then null; end;
 begin perform public.moderator_onboarding_provision_bind(own,id,2,m,'Fixture user',repeat('a',32),repeat('f',64));
  raise exception 'Forced PIN failure not hit'; exception when check_violation then null; end;
 r:=public.moderator_onboarding_provision_ready(own,id,2);
 if r->>'already_bound'<>'false' or r->>'room_id'<>current_setting('fixture.room') then
  raise exception 'PIN failure left a role or consumed agreement'; end if;
 r:=public.moderator_onboarding_provision_bind(own,id,2,m,'Fixture user',repeat('a',32),repeat('b',64));
 again:=public.moderator_onboarding_provision_bind(own,id,2,m,'Fixture user',repeat('a',32),repeat('b',64));
 if r->>'room_id'<>current_setting('fixture.room') or r is distinct from again or
  (r->>'expires_at')::timestamptz-(r->>'activated_at')::timestamptz<>interval '7 days' then raise exception 'Bad activation'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('fixture.mod'),true),
 set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('fixture.mod'),'role','authenticated')::text,true);
do $$ declare a jsonb:=public.moderator_onboarding_moderator_state(); begin
 if a is null or a->>'status'<>'active' or a->>'remaining_seconds' is null
  or a#>>'{owner_signature,revision}'<>'2' then raise exception 'Moderator cannot read exact bound agreement'; end if;
end $$;
reset role;
delete from public.comment_moderators where user_id=current_setting('fixture.mod')::uuid;
set local role authenticated;
do $$ begin
 if public.moderator_onboarding_moderator_state() is not null then raise exception 'Revoked moderator can read agreement'; end if;
end $$;
reset role;
set local role service_role;
do $$ begin
 begin perform public.moderator_onboarding_provision_bind(current_setting('fixture.owner')::uuid,current_setting('fixture.agreement')::uuid,2,
  current_setting('fixture.mod')::uuid,'Fixture user',repeat('a',32),repeat('b',64));
  raise exception 'Revoked assignment reused agreement'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
