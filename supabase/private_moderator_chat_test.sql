-- Self-contained rollback tests. Use only on a disposable Supabase
-- database with schema.sql and private_moderator_chat.sql applied.
-- No live users or messages are referenced; all UUIDs are synthetic.
begin;

do $test$
begin
  if exists (select 1 from public.admin_users)
     or exists (select 1 from public.comment_moderators)
     or exists (select 1 from public.private_moderator_chat_messages)
  then
    raise exception 'Run this suite only on an empty disposable database.';
  end if;
end $test$;

insert into auth.users(id,email,email_confirmed_at)
values
  ('10000000-0000-4000-8000-000000000001','chat-owner@example.invalid', now()),
  ('10000000-0000-4000-8000-000000000002','chat-moderator-a@example.invalid', now()),
  ('10000000-0000-4000-8000-000000000003','chat-moderator-b@example.invalid', now()),
  ('10000000-0000-4000-8000-000000000004','chat-unrelated@example.invalid', now());

insert into public.admin_users(user_id,display_name)
values ('10000000-0000-4000-8000-000000000001','Fixture Owner');

set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $test$
begin
  begin
    perform count(*) from public.private_moderator_chat_messages;
    raise exception 'anon could select';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.private_moderator_chat_state();
    raise exception 'anon could check state';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001','fixture');
    raise exception 'anon could send';
  exception when insufficient_privilege then null;
  end;
end $test$;
reset role;

set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000001"}',true);
do $test$
begin
  if public.private_moderator_chat_state()->>'ready' <> 'false' then
    raise exception 'owner ready without moderator';
  end if;
end $test$;
reset role;

-- Only the first fixture uses a fixed epoch so the stale-room and
-- generation rotation checks can address its exact historical room.
insert into public.comment_moderators(user_id,display_name,private_chat_room_id)
values ('10000000-0000-4000-8000-000000000002','Fixture Moderator A','20000000-0000-4000-8000-000000000001');

set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000001"}',true);
do $test$
declare r jsonb := public.private_moderator_chat_state();
begin
  if (r->>'ready',r->>'role',r->>'room_id') is distinct from
     ('true','owner','20000000-0000-4000-8000-000000000001') then
    raise exception 'owner state mismatch';
  end if;
  r := public.private_moderator_chat_send((r->>'room_id')::uuid,' fixture owner text ');
  if (r->>'sender_role',r->>'body') is distinct from ('owner','fixture owner text') then
    raise exception 'owner send cannot derive sender/trim correctly';
  end if;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001',repeat('x',2001));
    raise exception 'oversized message accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001',E'\t\n ');
    raise exception 'blank message accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    insert into public.private_moderator_chat_messages (room_id,owner_id,sender_role,body)
      values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','moderator','forged role');
    raise exception 'direct INSERT succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.private_moderator_chat_messages set body='forged edit';
    raise exception 'direct UPDATE succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.private_moderator_chat_messages;
    raise exception 'direct DELETE succeeded';
  exception when insufficient_privilege then null;
  end;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000002"}',true);
do $test$
declare r jsonb := public.private_moderator_chat_state();
begin
  if r->>'role' is distinct from 'moderator'
     or (select count(*) from public.private_moderator_chat_messages) <> 1 then
    raise exception 'moderator state/read mismatch';
  end if;
  r := public.private_moderator_chat_send((r->>'room_id')::uuid,'fixture moderator text');
  if r->>'sender_role' is distinct from 'moderator' then
    raise exception 'moderator send did not derive its role';
  end if;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000004"}',true);
do $test$
begin
  if public.private_moderator_chat_state()->>'ready' is distinct from 'false'
     or exists (select 1 from public.private_moderator_chat_messages) then
    raise exception 'unrelated authenticated user accessed room';
  end if;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001','fixture');
    raise exception 'unrelated auth could send';
  exception when insufficient_privilege then null;
  end;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000001"}',true);
do $test$
begin
  if (select count(*) from public.private_moderator_chat_messages) <> 2 then
    raise exception 'owner could not read both messages';
  end if;
end $test$;
reset role;

-- Move to a different moderator. Old rows still exist but cannot be seen
-- by the revoked account, the next moderator, or the owner in the new room.
delete from public.comment_moderators where user_id='10000000-0000-4000-8000-000000000002';
insert into public.comment_moderators(user_id,display_name)
values ('10000000-0000-4000-8000-000000000003','Fixture Moderator B');

set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000002"}',true);
do $test$
begin
  if public.private_moderator_chat_state()->>'ready' is distinct from 'false'
     or exists (select 1 from public.private_moderator_chat_messages) then
    raise exception 'revoked account still had access';
  end if;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001','fixture');
    raise exception 'revoked account could send';
  exception when insufficient_privilege then null;
  end;
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000003"}',true);
do $test$
declare r jsonb := public.private_moderator_chat_state();
begin
  if r->>'role' is distinct from 'moderator'
     or r->>'room_id' = '20000000-0000-4000-8000-000000000001'
     or exists (select 1 from public.private_moderator_chat_messages) then
    raise exception 'replacement moderator inherited previous room';
  end if;
  perform public.private_moderator_chat_send((r->>'room_id')::uuid,'fixture replacement text');
end $test$;

select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000001"}',true);
do $test$
begin
  if (select count(*) from public.private_moderator_chat_messages) <> 1
     or exists (select 1 from public.private_moderator_chat_messages where room_id='20000000-0000-4000-8000-000000000001') then
    raise exception 'owner saw history of another assignment';
  end if;
  begin
    perform public.private_moderator_chat_send('20000000-0000-4000-8000-000000000001','fixture');
    raise exception 'owner could send to stale room';
  exception when insufficient_privilege then null;
  end;
end $test$;
reset role;

delete from public.comment_moderators where user_id='10000000-0000-4000-8000-000000000003';
insert into public.comment_moderators(user_id,display_name)
values ('10000000-0000-4000-8000-000000000002','Fixture Moderator A');
set local role authenticated;
select set_config('request.jwt.claims','{"role":"authenticated","sub":"10000000-0000-4000-8000-000000000002"}',true);
do $test$
declare r jsonb := public.private_moderator_chat_state();
begin
  if r->>'role' is distinct from 'moderator'
     or r->>'room_id' = '20000000-0000-4000-8000-000000000001'
     or exists (select 1 from public.private_moderator_chat_messages) then
    raise exception 're-grant of exact account restored old room';
  end if;
end $test$;
reset role;

select 'private moderator chat: all rollback assertions passed' as outcome;
rollback;
