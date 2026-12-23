-- Rollback-only synthetic test. Run after the moderator and one-account migrations.
-- This test intentionally refuses to run if a real moderator is present.
begin;
do $$ begin
  if exists(select 1 from public.comment_moderators) then
    raise exception 'Moderator budget test requires an empty roster; use a disposable database';
  end if;
end $$;
select set_config('mod_budget_test.owner_id',gen_random_uuid()::text,true),
       set_config('mod_budget_test.mod_a',gen_random_uuid()::text,true),
       set_config('mod_budget_test.mod_b',gen_random_uuid()::text,true),
       set_config('mod_budget_test.visitor_id',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,email_confirmed_at,created_at,updated_at,raw_app_meta_data,raw_user_meta_data)
select id,'authenticated','authenticated',id::text || '@example.invalid',now(),now(),now(),'{}'::jsonb,'{}'::jsonb
from (values
  (current_setting('mod_budget_test.owner_id')::uuid),
  (current_setting('mod_budget_test.mod_a')::uuid),
  (current_setting('mod_budget_test.mod_b')::uuid),
  (current_setting('mod_budget_test.visitor_id')::uuid)
) as identities(id);
insert into public.admin_users(user_id,display_name)
values(current_setting('mod_budget_test.owner_id')::uuid,'Temporary budget test owner');

set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('mod_budget_test.owner_id'),true);
do $$ declare i integer; roster jsonb;
begin
  for i in 1..5 loop
    if not public.owner_consume_moderator_account_budget() then
      raise exception 'Owner budget rejected attempt % prematurely',i;
    end if;
  end loop;
  if public.owner_consume_moderator_account_budget() then
    raise exception 'Sixth owner attempt unexpectedly accepted';
  end if;
  perform public.owner_set_comment_moderator(current_setting('mod_budget_test.mod_a')||'@example.invalid','Synthetic Moderator A');
  begin
    perform public.owner_set_comment_moderator(current_setting('mod_budget_test.mod_b')||'@example.invalid','Synthetic Moderator B');
    raise exception 'Second active moderator unexpectedly granted' using errcode='P0002';
  exception when unique_violation then null;
  end;
  roster := public.owner_list_comment_moderators();
  if jsonb_array_length(roster) <> 1 or roster->0->>'user_id' <> current_setting('mod_budget_test.mod_a') then
    raise exception 'Single roster invariant failed';
  end if;
  if not (public.owner_revoke_comment_moderator(current_setting('mod_budget_test.mod_a')::uuid)->>'revoked')::boolean then
    raise exception 'First moderator revoke failed';
  end if;
  perform public.owner_set_comment_moderator(current_setting('mod_budget_test.mod_b')||'@example.invalid','Synthetic Moderator B');
  roster := public.owner_list_comment_moderators();
  if jsonb_array_length(roster) <> 1 or roster->0->>'user_id' <> current_setting('mod_budget_test.mod_b') then
    raise exception 'Replacement moderator not granted correctly';
  end if;
end $$;

select set_config('request.jwt.claim.sub',current_setting('mod_budget_test.visitor_id'),true);
do $$ begin
  begin
    perform public.owner_consume_moderator_account_budget();
    raise exception 'Ordinary visitor consumed owner budget' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
  begin
    perform owner_id from public.moderator_account_budget;
    raise exception 'Ordinary visitor read private budget table' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claim.sub',current_setting('mod_budget_test.mod_b'),true);
do $$ begin
  if not (public.verify_moderator_status()->>'is_moderator')::boolean then
    raise exception 'Replacement moderator role not verified';
  end if;
  begin
    perform public.owner_consume_moderator_account_budget();
    raise exception 'Moderator consumed owner budget' using errcode='P0002';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Simulate only the synthetic owner's window expiry using the privileged test session.
reset role;
update public.moderator_account_budget set window_started_at=clock_timestamp()-interval '11 minutes'
where owner_id=current_setting('mod_budget_test.owner_id')::uuid;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('mod_budget_test.owner_id'),true);
do $$ begin
  if not public.owner_consume_moderator_account_budget() then
    raise exception 'Expired window did not reset';
  end if;
end $$;
reset role;
do $$ begin
  if (select attempts from public.moderator_account_budget where owner_id=current_setting('mod_budget_test.owner_id')::uuid) <> 1 then
    raise exception 'Budget counter did not reset to one';
  end if;
end $$;
rollback;
