-- Private pre-account moderator agreements. Dependencies: schema.sql Studio PIN suffix,
-- private_moderator_chat.sql, moderator_contract.sql. No data backfill or activation.
create table if not exists private_moderator_chat_internal.onboarding_agreements (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null,
 document_number text not null unique check(document_number ~ '^DZ-MOD/[0-9]{4}/[0-9]{2}/[A-Z0-9]{6}$'),
 created_at timestamptz not null default clock_timestamp(),
 current_revision integer not null default 1 check(current_revision>0),
 reserved_room_id uuid not null unique default gen_random_uuid(),
 room_id uuid unique check(room_id=reserved_room_id),
 moderator_id uuid,
 binding_xid xid8,
 activated_at timestamptz,
 expires_at timestamptz,
 check ((room_id is null) = (moderator_id is null)
    and (room_id is null) = (binding_xid is null)
    and (room_id is null) = (activated_at is null)
    and (room_id is null) = (expires_at is null)
    and (activated_at is null or expires_at>activated_at))
);
create unique index if not exists onboarding_one_pending_agreement
 on private_moderator_chat_internal.onboarding_agreements(owner_id) where room_id is null;
create table if not exists private_moderator_chat_internal.onboarding_versions (
 agreement_id uuid not null references private_moderator_chat_internal.onboarding_agreements(id),
 revision integer not null check(revision>0),
 draft jsonb not null,
 candidate jsonb,
 candidate_signed_at timestamptz,
 candidate_signature_png bytea,
 owner_signed_at timestamptz,
 owner_signature_png bytea,
 primary key (agreement_id,revision),
 check ((candidate is null)=(candidate_signed_at is null)
    and (candidate is null)=(candidate_signature_png is null)
    and (owner_signed_at is null)=(owner_signature_png is null)
    and (owner_signed_at is null or candidate_signed_at is not null and owner_signed_at>=candidate_signed_at))
);
create table if not exists private_moderator_chat_internal.onboarding_invites (
 agreement_id uuid not null,
 revision integer not null,
 token_hash bytea not null unique check(octet_length(token_hash)=32),
 expires_at timestamptz not null,
 primary key (agreement_id,revision),
 foreign key (agreement_id,revision) references private_moderator_chat_internal.onboarding_versions(agreement_id,revision)
);
create table if not exists private_moderator_chat_internal.onboarding_rollout (
 singleton boolean primary key default true check(singleton),
 enforce_roster_gate boolean not null default false
);
insert into private_moderator_chat_internal.onboarding_rollout(singleton) values(true) on conflict do nothing;
alter table private_moderator_chat_internal.onboarding_agreements enable row level security;
alter table private_moderator_chat_internal.onboarding_versions enable row level security;
alter table private_moderator_chat_internal.onboarding_invites enable row level security;
alter table private_moderator_chat_internal.onboarding_rollout enable row level security;
revoke all on private_moderator_chat_internal.onboarding_agreements,
 private_moderator_chat_internal.onboarding_versions,private_moderator_chat_internal.onboarding_invites,
 private_moderator_chat_internal.onboarding_rollout from public,anon,authenticated,service_role;

create or replace function private_moderator_chat_internal.onboarding_verified_owner(p_id uuid)
returns boolean language sql stable set search_path='' as $$
 select p_id is not null and (select count(*) from public.admin_users)=1 and exists(
  select 1 from public.admin_users a join auth.users u on u.id=a.user_id
  where a.user_id=p_id and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
    and (u.banned_until is null or u.banned_until<=statement_timestamp())
    and not exists(select 1 from public.comment_moderators m where m.user_id=p_id))
$$;

create or replace function private_moderator_chat_internal.onboarding_text(p text,p_max int,p_required boolean default true)
returns text language plpgsql immutable set search_path='' as $$
declare s text:=regexp_replace(coalesce(p,''),'^[[:space:]]+|[[:space:]]+$','','g');
begin
 if (p_required and s='') or char_length(s)>p_max or replace(replace(replace(s,chr(10),''),chr(13),''),chr(9),'') ~ '[[:cntrl:]]'
 then raise exception 'Invalid agreement field' using errcode='22023'; end if;
 return s;
end $$;

create or replace function private_moderator_chat_internal.onboarding_draft(p jsonb)
returns jsonb language plpgsql immutable set search_path='' as $$
declare base jsonb; extras jsonb:='{}'; k text;
begin
 if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>85000 or p?'moderator_name' then
   raise exception 'Invalid onboarding draft' using errcode='22023';
 end if;
 base:=private_moderator_chat_internal.validate_contract_draft(
  (p-array['owner_display_name','owner_domicile','purpose','rights_obligations','closing'])
  || jsonb_build_object('moderator_name','Pending candidate')) - 'moderator_name';
 foreach k in array array['owner_display_name','owner_domicile','purpose','rights_obligations','closing'] loop
  if jsonb_typeof(p->k) is distinct from 'string' then
   raise exception 'Missing or invalid contract field %',k using errcode='22023';
  end if;
  extras:=extras||jsonb_build_object(k,private_moderator_chat_internal.onboarding_text(p->>k,
   case when k='owner_display_name' then 80 when k='owner_domicile' then 300 else 3500 end));
 end loop;
 if char_length((base||extras)::text)>22000 then raise exception 'Agreement is too long' using errcode='22023'; end if;
 return base||extras;
end $$;

create or replace function private_moderator_chat_internal.onboarding_candidate(p jsonb)
returns jsonb language plpgsql immutable set search_path='' as $$
declare k text; s text; c jsonb:='{}';
begin
 if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>4000
   or (p-array['full_name','display_name','domicile']) <> '{}'::jsonb then
  raise exception 'Invalid candidate details' using errcode='22023';
 end if;
 foreach k in array array['full_name','display_name','domicile'] loop
  if jsonb_typeof(p->k) is distinct from 'string' then
   raise exception 'Missing or invalid candidate field %',k using errcode='22023';
  end if;
  s:=private_moderator_chat_internal.onboarding_text(p->>k,
    case when k='display_name' then 80 when k='full_name' then 160 else 300 end);
  if (k='display_name' and lower(s) in ('developer project','admin','owner','moderator')) or s ~ '[[:cntrl:]]' then
   raise exception 'Invalid candidate field %',k using errcode='22023';
  end if;
  c:=c||jsonb_build_object(k,s);
 end loop;
 return c;
end $$;

create or replace function private_moderator_chat_internal.onboarding_json(
 a private_moderator_chat_internal.onboarding_agreements,
 v private_moderator_chat_internal.onboarding_versions)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',a.id,'document_number',a.document_number,'revision',v.revision,
 'draft',v.draft,'candidate',v.candidate,'created_at',a.created_at,
 'room_id',case when v.revision=a.current_revision then a.room_id end,
 'activated_at',case when v.revision=a.current_revision then a.activated_at end,
 'expires_at',case when v.revision=a.current_revision then a.expires_at end,
 'server_now',statement_timestamp(),
 'remaining_seconds',case when v.revision=a.current_revision and a.expires_at is not null then greatest(0,
  ceil(extract(epoch from a.expires_at-statement_timestamp()))) end,
 'status',case when v.revision<>a.current_revision then 'superseded'
  when a.room_id is not null and not exists(select 1 from public.comment_moderators m
   where m.user_id=a.moderator_id and m.private_chat_room_id=a.room_id) then 'revoked'
  when a.expires_at<=statement_timestamp() then 'expired' when a.room_id is not null then 'active'
  when v.owner_signed_at is not null then 'signed' when v.candidate_signed_at is not null then 'candidate_signed'
  when exists(select 1 from private_moderator_chat_internal.onboarding_invites i
   where i.agreement_id=a.id and i.revision=v.revision and i.expires_at>statement_timestamp()) then 'awaiting_candidate'
  else 'draft' end,
 'candidate_signature',case when v.candidate_signed_at is not null then jsonb_build_object(
  'role','candidate','revision',v.revision,'signed_at',v.candidate_signed_at,
  'png_data_url','data:image/png;base64,'||replace(encode(v.candidate_signature_png,'base64'),chr(10),'')) end,
 'owner_signature',case when v.owner_signed_at is not null then jsonb_build_object(
  'role','owner','revision',v.revision,'signed_at',v.owner_signed_at,
  'png_data_url','data:image/png;base64,'||replace(encode(v.owner_signature_png,'base64'),chr(10),'')) end)
$$;

create or replace function public.moderator_onboarding_owner_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select private_moderator_chat_internal.onboarding_json(a,v) into result
 from private_moderator_chat_internal.onboarding_agreements a
 join private_moderator_chat_internal.onboarding_versions v on (v.agreement_id,v.revision)=(a.id,a.current_revision)
 where a.owner_id=uid order by a.created_at desc limit 1;
 return result;
end $$;

create or replace function public.moderator_onboarding_owner_version(p_id uuid,p_revision int)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select private_moderator_chat_internal.onboarding_json(a,v) into result
 from private_moderator_chat_internal.onboarding_agreements a
 join private_moderator_chat_internal.onboarding_versions v on v.agreement_id=a.id
 where a.id=p_id and a.owner_id=uid and v.revision=p_revision;
 return result;
end $$;

create or replace function public.moderator_onboarding_owner_history(p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(summary order by created_at desc,revision desc),'[]'::jsonb) into result
 from (
  select a.created_at,v.revision,jsonb_build_object(
   'id',a.id,'document_number',a.document_number,'revision',v.revision,
   'candidate_name',v.candidate->>'full_name','candidate_signed_at',v.candidate_signed_at,
   'owner_signed_at',v.owner_signed_at,
   'activated_at',case when v.revision=a.current_revision then a.activated_at end,
   'expires_at',case when v.revision=a.current_revision then a.expires_at end
  ) summary
  from private_moderator_chat_internal.onboarding_agreements a
  join private_moderator_chat_internal.onboarding_versions v on v.agreement_id=a.id
  where a.owner_id=uid and v.candidate_signed_at is not null
  order by a.created_at desc,v.revision desc limit least(50,greatest(1,coalesce(p_limit,20)))
 ) history;
 return result;
end $$;

create or replace function public.moderator_onboarding_owner_save(p_id uuid,p_expected_revision int,p_draft jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a private_moderator_chat_internal.onboarding_agreements;
 v private_moderator_chat_internal.onboarding_versions; d jsonb;
 alphabet constant text:='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 stamp text:=to_char(timezone('UTC',clock_timestamp()),'YYYY/MM');
 suffix text; bytes bytea; j int; idx int;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 d:=private_moderator_chat_internal.onboarding_draft(p_draft);
 if p_id is null then
  if p_expected_revision is distinct from 0 then raise exception 'Agreement revision changed' using errcode='40001'; end if;
  for j in 1..20 loop
   bytes:=extensions.gen_random_bytes(6); suffix:='';
   for idx in 0..5 loop suffix:=suffix||substr(alphabet,1+get_byte(bytes,idx)%36,1); end loop;
   insert into private_moderator_chat_internal.onboarding_agreements(owner_id,document_number)
   values(uid,'DZ-MOD/'||stamp||'/'||suffix)
   on conflict(document_number) do nothing returning * into a;
   exit when found;
  end loop;
  if a.id is null then raise exception 'Unable to issue agreement number' using errcode='40001'; end if;
 else
  select * into a from private_moderator_chat_internal.onboarding_agreements
   where id=p_id and owner_id=uid for update;
  if not found or a.room_id is not null or a.current_revision is distinct from p_expected_revision then
   raise exception 'Agreement revision is unavailable' using errcode='40001'; end if;
  select * into v from private_moderator_chat_internal.onboarding_versions
   where agreement_id=a.id and revision=a.current_revision;
  if v.draft=d then return private_moderator_chat_internal.onboarding_json(a,v); end if;
  delete from private_moderator_chat_internal.onboarding_invites where agreement_id=a.id;
  update private_moderator_chat_internal.onboarding_agreements set current_revision=current_revision+1
   where id=a.id returning * into a;
 end if;
 insert into private_moderator_chat_internal.onboarding_versions(agreement_id,revision,draft)
 values(a.id,a.current_revision,d) returning * into v;
 return private_moderator_chat_internal.onboarding_json(a,v);
end $$;

create or replace function public.moderator_onboarding_owner_invite(p_id uuid,p_expected_revision int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a private_moderator_chat_internal.onboarding_agreements;
 v private_moderator_chat_internal.onboarding_versions; raw_token text; due timestamptz;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select * into a from private_moderator_chat_internal.onboarding_agreements
  where id=p_id and owner_id=uid for update;
 if not found or a.room_id is not null or a.current_revision is distinct from p_expected_revision then
  raise exception 'Agreement revision is unavailable' using errcode='40001'; end if;
 select * into v from private_moderator_chat_internal.onboarding_versions
   where agreement_id=a.id and revision=a.current_revision;
 if v.candidate_signed_at is not null then raise exception 'Candidate already signed' using errcode='22023'; end if;
 raw_token:=encode(extensions.gen_random_bytes(32),'hex'); due:=clock_timestamp()+interval '48 hours';
 insert into private_moderator_chat_internal.onboarding_invites(agreement_id,revision,token_hash,expires_at)
  values(a.id,v.revision,sha256(decode(raw_token,'hex')),due)
  on conflict(agreement_id,revision) do update set token_hash=excluded.token_hash,expires_at=excluded.expires_at;
 return jsonb_build_object('token',raw_token,'expires_at',due,'agreement',private_moderator_chat_internal.onboarding_json(a,v));
end $$;

create or replace function public.moderator_onboarding_candidate_state(p_token text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' then return null; end if;
 select jsonb_build_object('id',a.id,'document_number',a.document_number,'revision',v.revision,
  'draft',v.draft,'status','awaiting_candidate') into result
 from private_moderator_chat_internal.onboarding_invites i
 join private_moderator_chat_internal.onboarding_agreements a on (a.id,a.current_revision)=(i.agreement_id,i.revision)
 join private_moderator_chat_internal.onboarding_versions v on (v.agreement_id,v.revision)=(i.agreement_id,i.revision)
 where i.token_hash=sha256(decode(p_token,'hex')) and i.expires_at>statement_timestamp()
  and a.room_id is null and v.candidate_signed_at is null
  and private_moderator_chat_internal.onboarding_verified_owner(a.owner_id);
 return result;
end $$;

create or replace function public.moderator_onboarding_candidate_submit(p_token text,p_expected_revision int,p_candidate jsonb,p_confirmed boolean,p_signature_png text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a private_moderator_chat_internal.onboarding_agreements;
 v private_moderator_chat_internal.onboarding_versions; hashed bytea;
begin
 if p_token is null or p_token !~ '^[a-f0-9]{64}$' or p_confirmed is not true then
  raise exception 'Invite or explicit consent unavailable' using errcode='42501'; end if;
 hashed:=sha256(decode(p_token,'hex'));
 -- Serialize with owner revision/invite changes before rechecking token.
 select oa.* into a from private_moderator_chat_internal.onboarding_agreements oa
 join private_moderator_chat_internal.onboarding_invites i on i.agreement_id=oa.id
 where i.token_hash=hashed for update of oa;
 if not found or a.room_id is not null or a.current_revision is distinct from p_expected_revision
  or not private_moderator_chat_internal.onboarding_verified_owner(a.owner_id) then
  raise exception 'Invite unavailable' using errcode='42501'; end if;
 delete from private_moderator_chat_internal.onboarding_invites
  where agreement_id=a.id and revision=a.current_revision and token_hash=hashed and expires_at>clock_timestamp();
 if not found then raise exception 'Invite unavailable' using errcode='42501'; end if;
 update private_moderator_chat_internal.onboarding_versions set
  candidate=private_moderator_chat_internal.onboarding_candidate(p_candidate),
  candidate_signed_at=clock_timestamp(),
  candidate_signature_png=private_moderator_chat_internal.validate_contract_png(p_signature_png)
 where agreement_id=a.id and revision=a.current_revision and candidate_signed_at is null returning * into v;
 if not found then raise exception 'Invite unavailable' using errcode='42501'; end if;
 return private_moderator_chat_internal.onboarding_json(a,v);
end $$;

create or replace function public.moderator_onboarding_owner_sign(p_id uuid,p_expected_revision int,p_confirmed boolean,p_signature_png text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a private_moderator_chat_internal.onboarding_agreements;
 v private_moderator_chat_internal.onboarding_versions;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(uid) or p_confirmed is not true then
  raise exception 'Verified owner and explicit consent required' using errcode='42501'; end if;
 select * into a from private_moderator_chat_internal.onboarding_agreements
  where id=p_id and owner_id=uid for update;
 if not found or a.room_id is not null or a.current_revision is distinct from p_expected_revision then
  raise exception 'Agreement revision is unavailable' using errcode='40001'; end if;
 update private_moderator_chat_internal.onboarding_versions set owner_signed_at=clock_timestamp(),
  owner_signature_png=private_moderator_chat_internal.validate_contract_png(p_signature_png)
 where agreement_id=a.id and revision=a.current_revision and candidate_signed_at is not null
  and owner_signed_at is null returning * into v;
 if not found then raise exception 'Current candidate signature is required; owner may sign only once' using errcode='22023'; end if;
 return private_moderator_chat_internal.onboarding_json(a,v);
end $$;

create or replace function public.moderator_onboarding_moderator_state()
returns jsonb language sql stable security definer set search_path='' as $$
 select private_moderator_chat_internal.onboarding_json(a,v)
 from private_moderator_chat_internal.current_assignment() cur
 join private_moderator_chat_internal.onboarding_agreements a
  on (a.room_id,a.owner_id,a.moderator_id)=(cur.room_id,cur.owner_id,cur.moderator_id)
 join private_moderator_chat_internal.onboarding_versions v
  on (v.agreement_id,v.revision)=(a.id,a.current_revision)
 where cur.viewer_role='moderator' and v.owner_signed_at is not null and v.candidate_signed_at is not null
$$;

create or replace function public.moderator_onboarding_provision_ready(p_owner_id uuid,p_id uuid,p_expected_revision int)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a private_moderator_chat_internal.onboarding_agreements; c jsonb;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(p_owner_id) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select * into a from private_moderator_chat_internal.onboarding_agreements
  where id=p_id and owner_id=p_owner_id and current_revision=p_expected_revision;
 if not found then raise exception 'Agreement unavailable' using errcode='42501'; end if;
 select candidate into c from private_moderator_chat_internal.onboarding_versions
  where agreement_id=a.id and revision=a.current_revision and owner_signed_at is not null and candidate_signed_at is not null
   and (a.room_id is not null or private_moderator_chat_internal.contract_expires(draft,statement_timestamp())>statement_timestamp());
 if not found then raise exception 'Both current signatures and valid term required' using errcode='22023'; end if;
 if a.room_id is null and exists(select 1 from public.comment_moderators) then
  raise exception 'A moderator is already active' using errcode='23505'; end if;
 return jsonb_build_object('id',a.id,'revision',a.current_revision,'room_id',a.reserved_room_id,
  'technical_email','moderator-'||a.id::text||'@example.invalid','candidate',c,
  'already_bound',a.room_id is not null,'moderator_id',a.moderator_id);
end $$;

-- The same lock serializes roster placement through every code path. Default-OFF
-- gating leaves existing recovery flows intact pending explicit rollout approval.
create or replace function private_moderator_chat_internal.onboarding_roster_gate()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and (new.user_id,new.private_chat_room_id) is not distinct from (old.user_id,old.private_chat_room_id) then
  return new;
 end if;
 perform pg_advisory_xact_lock(1867612423,41016);
 if exists(select 1 from private_moderator_chat_internal.onboarding_rollout where enforce_roster_gate)
  and not exists(select 1 from private_moderator_chat_internal.onboarding_agreements a
   join private_moderator_chat_internal.onboarding_versions v on (v.agreement_id,v.revision)=(a.id,a.current_revision)
   where (a.room_id,a.moderator_id)=(new.private_chat_room_id,new.user_id) and a.activated_at is not null and a.binding_xid=pg_current_xact_id()
    and v.owner_signed_at is not null and v.candidate_signed_at is not null) then
  raise exception 'A signed moderator agreement is required for new activation' using errcode='42501';
 end if;
 return new;
end $$;
drop trigger if exists studio_onboarding_roster_gate on public.comment_moderators;
create trigger studio_onboarding_roster_gate before insert or update of user_id,private_chat_room_id
 on public.comment_moderators for each row execute function private_moderator_chat_internal.onboarding_roster_gate();

create or replace function public.moderator_onboarding_provision_bind(
 p_owner_id uuid,p_id uuid,p_expected_revision int,p_moderator_id uuid,p_display_name text,p_pin_salt text,p_pin_verifier text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a private_moderator_chat_internal.onboarding_agreements;
 v private_moderator_chat_internal.onboarding_versions;
 active_time timestamptz; due timestamptz;
begin
 if not private_moderator_chat_internal.onboarding_verified_owner(p_owner_id) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(1867612423,41016);
 perform 1 from public.admin_users ao join auth.users u on u.id=ao.user_id
 where ao.user_id=p_owner_id and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
  and (u.banned_until is null or u.banned_until<=clock_timestamp()) for share of ao,u;
 if not found or not private_moderator_chat_internal.onboarding_verified_owner(p_owner_id) then
  raise exception 'Owner verification required' using errcode='42501'; end if;
 select * into a from private_moderator_chat_internal.onboarding_agreements
  where id=p_id and owner_id=p_owner_id and current_revision=p_expected_revision for update;
 if not found then raise exception 'Agreement unavailable' using errcode='42501'; end if;
 select * into v from private_moderator_chat_internal.onboarding_versions
  where agreement_id=a.id and revision=a.current_revision and owner_signed_at is not null and candidate_signed_at is not null;
 if not found then raise exception 'Both current signatures required' using errcode='22023'; end if;
 if a.room_id is not null then
  if a.moderator_id=p_moderator_id and exists(select 1 from public.comment_moderators m
   where (m.user_id,m.private_chat_room_id)=(a.moderator_id,a.room_id)) then
   return jsonb_build_object('room_id',a.room_id,'moderator_id',a.moderator_id,'activated_at',a.activated_at,'expires_at',a.expires_at);
  end if;
  raise exception 'Agreement has already been used' using errcode='42501';
 end if;
 if exists(select 1 from public.comment_moderators) then
  raise exception 'A moderator is already active' using errcode='23505'; end if;
 if (v.candidate->>'display_name') is distinct from p_display_name or p_moderator_id=p_owner_id
  or p_pin_salt is null or p_pin_salt !~ '^([a-f0-9]{32}|[a-f0-9]{64})$'
  or p_pin_verifier is null or p_pin_verifier !~ '^[a-f0-9]{64}$' then
  raise exception 'Invalid moderator activation details' using errcode='22023'; end if;
 perform 1 from auth.users u where u.id=p_moderator_id
   and lower(u.email)=('moderator-'||a.id::text||'@example.invalid')
   and (u.raw_app_meta_data->>'onboarding_agreement_id')=a.id::text
   and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
   and (u.banned_until is null or u.banned_until<=clock_timestamp())
   and not exists(select 1 from public.admin_users adm where adm.user_id=u.id)
   for share;
 if not found then raise exception 'Prepared moderator identity unavailable' using errcode='42501'; end if;
 active_time:=clock_timestamp();
 due:=private_moderator_chat_internal.contract_expires(v.draft,active_time);
 if due is null or due<=active_time then raise exception 'Agreement term has expired' using errcode='22023'; end if;
 update private_moderator_chat_internal.onboarding_agreements
 set room_id=reserved_room_id,moderator_id=p_moderator_id,binding_xid=pg_current_xact_id(),activated_at=active_time,expires_at=due
 where id=a.id returning * into a;
 insert into public.comment_moderators(user_id,display_name,private_chat_room_id)
  values(a.moderator_id,p_display_name,a.room_id);
 insert into public.studio_pin_verifiers(role,user_id,assignment_room_id,salt,verifier)
  values('moderator',a.moderator_id,a.room_id,p_pin_salt,p_pin_verifier)
  on conflict(role) do update set user_id=excluded.user_id,assignment_room_id=excluded.assignment_room_id,
    salt=excluded.salt,verifier=excluded.verifier,updated_at=clock_timestamp();
 return jsonb_build_object('room_id',a.room_id,'moderator_id',a.moderator_id,'activated_at',a.activated_at,'expires_at',a.expires_at);
end $$;
revoke all on function private_moderator_chat_internal.onboarding_verified_owner(uuid) from public,anon,authenticated,service_role;
revoke all on function private_moderator_chat_internal.onboarding_text(text,int,boolean) from public,anon,authenticated,service_role;
revoke all on function private_moderator_chat_internal.onboarding_draft(jsonb) from public,anon,authenticated,service_role;
revoke all on function private_moderator_chat_internal.onboarding_candidate(jsonb) from public,anon,authenticated,service_role;
revoke all on function private_moderator_chat_internal.onboarding_json(private_moderator_chat_internal.onboarding_agreements,private_moderator_chat_internal.onboarding_versions) from public,anon,authenticated,service_role;
revoke all on function private_moderator_chat_internal.onboarding_roster_gate() from public,anon,authenticated,service_role;
revoke all on function public.moderator_onboarding_owner_state() from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_state() to authenticated;
revoke all on function public.moderator_onboarding_owner_version(uuid,int) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_version(uuid,int) to authenticated;
revoke all on function public.moderator_onboarding_owner_save(uuid,int,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_save(uuid,int,jsonb) to authenticated;
revoke all on function public.moderator_onboarding_owner_invite(uuid,int) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_invite(uuid,int) to authenticated;
revoke all on function public.moderator_onboarding_candidate_state(text) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_candidate_state(text) to anon,authenticated;
revoke all on function public.moderator_onboarding_candidate_submit(text,int,jsonb,boolean,text) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_candidate_submit(text,int,jsonb,boolean,text) to anon,authenticated;
revoke all on function public.moderator_onboarding_owner_sign(uuid,int,boolean,text) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_sign(uuid,int,boolean,text) to authenticated;
revoke all on function public.moderator_onboarding_moderator_state() from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_moderator_state() to authenticated;
revoke all on function public.moderator_onboarding_provision_ready(uuid,uuid,int) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_provision_ready(uuid,uuid,int) to service_role;
revoke all on function public.moderator_onboarding_provision_bind(uuid,uuid,int,uuid,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_provision_bind(uuid,uuid,int,uuid,text,text,text) to service_role;
revoke all on function public.moderator_onboarding_owner_history(int) from public,anon,authenticated,service_role;
grant execute on function public.moderator_onboarding_owner_history(int) to authenticated;
