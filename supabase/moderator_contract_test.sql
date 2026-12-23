-- Disposable database only. Synthetic records are rolled back.
begin;
do $test$ begin
  if exists(select 1 from public.admin_users)
     or exists(select 1 from public.comment_moderators)
     or exists(select 1 from private_moderator_chat_internal.contract_versions) then
    raise exception 'Use an empty disposable database for contract tests';
  end if;
end $test$;
insert into auth.users(id,email,email_confirmed_at) values
('30000000-0000-4000-8000-000000000001','contract-owner@example.invalid', now()),
('30000000-0000-4000-8000-000000000002','contract-mod-a@example.invalid', now()),
('30000000-0000-4000-8000-000000000003','contract-mod-b@example.invalid', now()),
('30000000-0000-4000-8000-000000000004','contract-unrelated@example.invalid', now());
insert into public.admin_users(user_id,display_name)
 values ('30000000-0000-4000-8000-000000000001','Fixture owner');
select set_config('fixture.contract_draft',
  '{"owner_name":"Fixture owner","moderator_name":"Fixture mod","place":"Fixture place","agreement_date":"2026-01-01","term_type":"days","term_days":7,"scope":"Fixture scope","conduct":"Fixture conduct","confidentiality":"Fixture confidentiality","compensation":"","termination":"Fixture termination","additional_terms":""}',true);
-- Generic 1x1 transparent PNG, not a real signature.
select set_config('fixture.contract_png',
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2S8AAAAASUVORK5CYII=',true);
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $test$ begin
  begin perform public.moderator_contract_state();raise exception 'anon state unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  begin perform public.moderator_contract_history(1);raise exception 'anon archive unexpectedly allowed';
  exception when insufficient_privilege then null; end;
end $test$;
reset role;

set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000001"}',true);
do $test$ begin
  if public.moderator_contract_state()->>'ready' <> 'false' then raise exception 'ready without assignment'; end if;
end $test$;
reset role;
insert into public.comment_moderators(user_id,display_name,private_chat_room_id)
 values ('30000000-0000-4000-8000-000000000002','Fixture Moderator A','40000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000001"}',true);
do $test$
declare room uuid := '40000000-0000-4000-8000-000000000001'; d jsonb:=current_setting('fixture.contract_draft')::jsonb; r jsonb;
begin
  r := public.moderator_contract_state();
  if (r->>'ready',r->>'role',r->>'room_id',r->>'contract') is distinct from ('true','owner',room::text,null::text) then
    raise exception 'bad empty owner state';
  end if;
  begin perform count(*) from private_moderator_chat_internal.contract_versions;
    raise exception 'direct table read unexpectedly allowed';
  exception when insufficient_privilege then null; end;
  begin perform public.moderator_contract_save(room,0,d||'{"term_days":3661}'::jsonb);
    raise exception 'invalid duration accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.moderator_contract_save(room,0,d||'{"agreement_date":"2026-02-31"}'::jsonb);
    raise exception 'invalid calendar date accepted'; exception when invalid_parameter_value then null; end;
  r := public.moderator_contract_save(room,0,d)->'contract';
  if (r->>'revision',r->>'status') is distinct from ('1','draft') then raise exception 'save failed'; end if;
  begin perform public.moderator_contract_sign(room,1,false,current_setting('fixture.contract_png'));
    raise exception 'signature without explicit consent accepted'; exception when invalid_parameter_value then null; end;
  begin perform public.moderator_contract_sign(room,1,true,'https://example.invalid/figure.png');
    raise exception 'arbitrary image URL accepted'; exception when invalid_parameter_value then null; end;
  r := public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'),true)->'contract';
  if r->>'status' is distinct from 'partially_signed' or r->>'activated_at' is not null
     or r->'owner_signature'->>'revision' is distinct from '1' or r->>'moderator_signature' is not null then
    raise exception 'bad owner first signature';
  end if;
  begin perform public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'));
    raise exception 'duplicate signature accepted'; exception when serialization_failure then null; end;
  begin perform public.moderator_contract_save(room,1,d||'{"scope":"Fixture revised"}'::jsonb);
    raise exception 'signed revision updated without confirmation'; exception when invalid_parameter_value then null; end;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000002"}',true);
do $test$
declare room uuid := '40000000-0000-4000-8000-000000000001'; r jsonb;
begin
  if public.moderator_contract_state()->>'role' <> 'moderator' then raise exception 'moderator state failed'; end if;
  begin perform public.moderator_contract_save(room,1,current_setting('fixture.contract_draft')::jsonb);
    raise exception 'moderator could edit'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_contract_history(20);
    raise exception 'moderator could read archive'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'),true);
    raise exception 'moderator reused owner image'; exception when insufficient_privilege then null; end;
  r := public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'))->'contract';
  if r->>'status' is distinct from 'active'
     or r->>'activated_at' is distinct from r->'moderator_signature'->>'signed_at'
     or (r->>'expires_at')::timestamptz - (r->>'activated_at')::timestamptz <> interval '7 days'
     or (r->>'remaining_seconds')::numeric not between 604799 and 604801
     or r->'owner_signature'->>'revision' is distinct from '1' then raise exception 'bad second signature/countdown'; end if;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000004"}',true);
do $test$
declare room uuid := '40000000-0000-4000-8000-000000000001';
begin
  if public.moderator_contract_state()->>'ready' <> 'false' then raise exception 'unrelated user ready'; end if;
  begin perform public.moderator_contract_history_version(room,1);
    raise exception 'unrelated user accessed contract'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'));
    raise exception 'unrelated user could sign'; exception when insufficient_privilege then null; end;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000001"}',true);
do $test$
declare room uuid := '40000000-0000-4000-8000-000000000001'; r jsonb;
begin
  r := public.moderator_contract_save(room,1,current_setting('fixture.contract_draft')::jsonb||'{"scope":"Fixture revised"}'::jsonb,true)->'contract';
  if r->>'revision' is distinct from '2' or r->>'status' is distinct from 'draft'
     or r->>'owner_signature' is not null or r->>'moderator_signature' is not null then
    raise exception 'new version inherited signatures';
  end if;
  if (public.moderator_contract_history_version(room,1)->'draft'->>'scope') is distinct from 'Fixture scope'
     or public.moderator_contract_history(20)->0->>'revision' is distinct from '1'
     or public.moderator_contract_state()->'effective_contract'->>'revision' is distinct from '1'
     or public.moderator_contract_state()->'effective_contract' ? 'owner_signature' then
    raise exception 'signed archive/effective agreement not preserved or oversized';
  end if;
  begin perform public.moderator_contract_sign(room,1,true,current_setting('fixture.contract_png'));
    raise exception 'stale revision signature accepted'; exception when serialization_failure then null; end;
end $test$;
reset role;

delete from public.comment_moderators where user_id='30000000-0000-4000-8000-000000000002';
insert into public.comment_moderators(user_id,display_name)
 values ('30000000-0000-4000-8000-000000000003','Fixture Moderator B');
set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000002"}',true);
do $test$ begin
  if public.moderator_contract_state()->>'ready' <> 'false' then raise exception 'revoked mod still active'; end if;
end $test$;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000003"}',true);
do $test$
declare room uuid := '40000000-0000-4000-8000-000000000001';r jsonb := public.moderator_contract_state();
begin
  if r->>'ready' is distinct from 'true' or r->>'contract' is not null or r->>'effective_contract' is not null or r->>'room_id'=room::text then
    raise exception 'replacement inherited previous contract';
  end if;
  begin perform public.moderator_contract_history_version(room,1);
    raise exception 'replacement queried prior contract'; exception when insufficient_privilege then null; end;
end $test$;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"30000000-0000-4000-8000-000000000001"}',true);
do $test$ begin
  if jsonb_array_length(public.moderator_contract_history(20)) <> 1
     or public.moderator_contract_state()->>'effective_contract' is not null then
    raise exception 'owner archive leaked unsigned draft or effective agreement crossed assignments';
  end if;
  begin perform public.moderator_contract_history_version('40000000-0000-4000-8000-000000000001',2);
    raise exception 'unsigned autosave accessible through archive detail'; exception when insufficient_privilege then null; end;
end $test$;
reset role;
-- Explicit calendar math and archive immutability checks independent of wall clock.
do $test$ begin
  if private_moderator_chat_internal.contract_expires('{"term_type":"months","term_months":1}'::jsonb,'2024-01-31T23:04:05Z') <> '2024-02-29T23:04:05Z'::timestamptz
     or private_moderator_chat_internal.contract_expires('{"term_type":"years","term_years":1}'::jsonb,'2024-02-29T23:04:05Z') <> '2025-02-28T23:04:05Z'::timestamptz
     or private_moderator_chat_internal.contract_expires('{"term_type":"date","expiry_date":"2026-12-23"}'::jsonb,'2026-12-01T00:00:00Z') <> '2026-12-24T00:00:00Z'::timestamptz
  then raise exception 'unexpected UTC calendar math'; end if;
  if not exists (
    select 1 from private_moderator_chat_internal.contract_versions v
    where v.revision=1 and v.owner_signed_by='30000000-0000-4000-8000-000000000001'
      and v.moderator_signed_by='30000000-0000-4000-8000-000000000002'
      and private_moderator_chat_internal.contract_json(v,v.expires_at)->>'status'='expired'
      and private_moderator_chat_internal.contract_json(v,v.expires_at)->>'remaining_seconds'='0'
  ) then raise exception 'actor IDs or expired countdown incorrect'; end if;
end $test$;

select 'moderator contract: all rollback assertions passed' as outcome;
rollback;
