-- Additive, opt-in Moderator Contract migration.
-- Depends on private_moderator_chat.sql; no change to moderator privileges or expiry.
-- Signatures are explicit per-session confirmations, never created by migration.

create table if not exists private_moderator_chat_internal.contract_versions (
  room_id uuid not null,
  owner_id uuid not null,
  moderator_id uuid not null,
  revision integer not null check (revision > 0),
  draft jsonb not null,
  created_at timestamptz not null default clock_timestamp(),
  owner_signed_by uuid,
  owner_signed_at timestamptz,
  owner_signature_png bytea,
  owner_used_existing_signature boolean not null default false,
  moderator_signed_by uuid,
  moderator_signed_at timestamptz,
  moderator_signature_png bytea,
  activated_at timestamptz,
  expires_at timestamptz,
  primary key (room_id, owner_id, revision),
  check (owner_id <> moderator_id),
  check ((owner_signed_by is null) = (owner_signed_at is null)
     and (owner_signed_at is null) = (owner_signature_png is null)
     and (owner_signed_by is null or owner_signed_by = owner_id)),
  check (not owner_used_existing_signature or owner_signed_at is not null),
  check ((moderator_signed_by is null) = (moderator_signed_at is null)
     and (moderator_signed_at is null) = (moderator_signature_png is null)
     and (moderator_signed_by is null or moderator_signed_by = moderator_id)),
  check ((activated_at is null) = (expires_at is null)
     and (activated_at is not null) = (owner_signed_at is not null and moderator_signed_at is not null)
     and (activated_at is null or (expires_at > activated_at
       and activated_at >= greatest(owner_signed_at,moderator_signed_at))))
);
create index if not exists moderator_contract_owner_history_idx
  on private_moderator_chat_internal.contract_versions (owner_id,created_at desc,revision desc);
alter table private_moderator_chat_internal.contract_versions enable row level security;
revoke all on table private_moderator_chat_internal.contract_versions from public, anon, authenticated, service_role;

create or replace function private_moderator_chat_internal.validate_contract_draft(p_draft jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $fn$
declare
  k text;
  s text;
  normalized jsonb := '{}'::jsonb;
  total integer := 0;
  mode text;
  term_key text;
  term_limit integer;
begin
  if jsonb_typeof(p_draft) is distinct from 'object'
     or octet_length(p_draft::text) > 65000 then
    raise exception 'Invalid contract draft' using errcode='22023';
  end if;
  if exists(select 1 from jsonb_object_keys(p_draft) as t(field)
    where field not in ('owner_name','moderator_name','place','agreement_date','term_type',
      'term_days','term_months','term_years','expiry_date','scope','conduct','confidentiality',
      'compensation','termination','additional_terms')) then
    raise exception 'Unknown contract field' using errcode='22023';
  end if;
  foreach k in array array['owner_name','moderator_name','place','scope','conduct',
      'confidentiality','compensation','termination','additional_terms'] loop
    if jsonb_typeof(p_draft->k) is distinct from 'string' then
      raise exception 'Missing or invalid contract field %', k using errcode='22023';
    end if;
    s := regexp_replace(p_draft->>k, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    if char_length(s) > (case when k in ('owner_name','moderator_name','place') then 160 else 3000 end)
       or (k not in ('compensation','additional_terms') and s = '') then
      raise exception 'Invalid length for contract field %', k using errcode='22023';
    end if;
    total := total + char_length(s);
    normalized := normalized || jsonb_build_object(k,s);
  end loop;
  if total > 12000 then raise exception 'Contract is too long' using errcode='22023'; end if;
  s := p_draft->>'agreement_date';
  if jsonb_typeof(p_draft->'agreement_date') is distinct from 'string'
    or s !~ '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$' then
    raise exception 'Agreement date must be YYYY-MM-DD' using errcode='22023';
  end if;
  perform s::date;
  normalized := normalized || jsonb_build_object('agreement_date',s);
  mode := p_draft->>'term_type';
  normalized := normalized || jsonb_build_object('term_type',mode);
  case mode
    when 'days' then term_key := 'term_days'; term_limit := 3660;
    when 'months' then term_key := 'term_months'; term_limit := 120;
    when 'years' then term_key := 'term_years'; term_limit := 10;
    when 'date' then term_key := 'expiry_date';
    else raise exception 'Invalid contract term type' using errcode='22023';
  end case;
  if exists(select 1 from jsonb_object_keys(p_draft) as t(field)
    where field in ('term_days','term_months','term_years','expiry_date') and field <> term_key) then
    raise exception 'Provide only the selected contract term field' using errcode='22023';
  end if;
  s := p_draft->>term_key;
  if mode = 'date' then
    if jsonb_typeof(p_draft->term_key) is distinct from 'string'
      or s !~ '^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$'
      or s::date < (normalized->>'agreement_date')::date then
      raise exception 'Expiry date must be on or after the agreement date' using errcode='22023';
    end if;
    return normalized || jsonb_build_object(term_key,s);
  end if;
  if jsonb_typeof(p_draft->term_key) is distinct from 'number'
    or s !~ '^[1-9][0-9]{0,3}$' or s::integer > term_limit then
    raise exception 'Invalid contract duration' using errcode='22023';
  end if;
  return normalized || jsonb_build_object(term_key,s::integer);
exception when invalid_datetime_format or datetime_field_overflow then
  raise exception 'Invalid contract calendar date' using errcode='22023';
end;
$fn$;
revoke all on function private_moderator_chat_internal.validate_contract_draft(jsonb) from public, anon, authenticated;

create or replace function private_moderator_chat_internal.validate_contract_png(data_url text)
returns bytea language plpgsql immutable set search_path = '' as $fn$
declare
  png bytea;
  w bigint;
  h bigint;
  png_len integer;
  pos integer := 8;
  chunk_len bigint;
  chunk_type text;
  seen_data boolean := false;
  seen_end boolean := false;
  n_chunks integer := 0;
begin
  if data_url is null or octet_length(data_url) > 273090
     or data_url !~ '^data:image/png;base64,[A-Za-z0-9+/]+={0,2}$' then
    raise exception 'Signature must be a PNG image up to 200 KiB' using errcode='22023';
  end if;
  png := decode(substring(data_url from 23),'base64');
  png_len := octet_length(png);
  if png_len not between 45 and 204800
     or substring(png from 1 for 8) <> decode('89504e470d0a1a0a','hex')
     or substring(png from 9 for 8) <> decode('0000000d49484452','hex') then
    raise exception 'Invalid PNG signature image' using errcode='22023';
  end if;
  w := get_byte(png,16)::bigint*16777216 + get_byte(png,17)*65536 + get_byte(png,18)*256 + get_byte(png,19);
  h := get_byte(png,20)::bigint*16777216 + get_byte(png,21)*65536 + get_byte(png,22)*256 + get_byte(png,23);
  if w not between 1 and 1024 or h not between 1 and 1024
     or get_byte(png,26) <> 0 or get_byte(png,27) <> 0 or get_byte(png,28) > 1 then
    raise exception 'Unsupported signature PNG dimensions or format' using errcode='22023';
  end if;
  while pos + 12 <= png_len loop
    n_chunks := n_chunks + 1;
    chunk_len := get_byte(png,pos)::bigint*16777216 + get_byte(png,pos+1)*65536
              + get_byte(png,pos+2)*256 + get_byte(png,pos+3);
    chunk_type := encode(substring(png from pos+5 for 4),'hex');
    if n_chunks > 256 or chunk_len > png_len - pos - 12 or (pos <> 8 and chunk_type = '49484452') then
      raise exception 'Invalid PNG chunk structure' using errcode='22023';
    end if;
    pos := pos + chunk_len::integer + 12;
    if chunk_type = '49444154' and chunk_len > 0 then seen_data := true; end if; -- IDAT
    if chunk_type = '49454e44' then -- IEND
      seen_end := chunk_len = 0 and pos = png_len;
      exit;
    end if;
  end loop;
  if not (seen_data and seen_end) then
    raise exception 'Incomplete signature PNG image' using errcode='22023';
  end if;
  return png;
end;
$fn$;
revoke all on function private_moderator_chat_internal.validate_contract_png(text) from public, anon, authenticated;

create or replace function private_moderator_chat_internal.contract_expires(draft jsonb, starts_at timestamptz)
returns timestamptz language sql immutable set search_path = '' as $fn$
  select case draft->>'term_type'
    when 'days' then timezone('UTC', timezone('UTC',starts_at) + make_interval(days=>(draft->>'term_days')::int))
    when 'months' then timezone('UTC', timezone('UTC',starts_at) + make_interval(months=>(draft->>'term_months')::int))
    when 'years' then timezone('UTC', timezone('UTC',starts_at) + make_interval(years=>(draft->>'term_years')::int))
    -- The selected UTC calendar date remains valid through end of day.
    when 'date' then timezone('UTC',((draft->>'expiry_date')::date+1)::timestamp)
  end;
$fn$;
revoke all on function private_moderator_chat_internal.contract_expires(jsonb,timestamptz) from public, anon, authenticated;

create or replace function private_moderator_chat_internal.contract_json(
  v private_moderator_chat_internal.contract_versions,
  server_time timestamptz,
  include_detail boolean default true
)
returns jsonb language sql stable set search_path = '' as $fn$
  select jsonb_build_object(
    'room_id',v.room_id,'revision',v.revision,'created_at',v.created_at,
    'activated_at',v.activated_at,'expires_at',v.expires_at,
    'remaining_seconds',case when v.expires_at is null then null else greatest(0,ceil(extract(epoch from v.expires_at-server_time))) end,
    'status',case when v.activated_at is not null then
      case when v.expires_at <= server_time then 'expired' else 'active' end
      when v.owner_signed_at is not null or v.moderator_signed_at is not null then 'partially_signed'
      else 'draft' end
  ) || case when include_detail then jsonb_build_object(
    'draft',v.draft,
    'owner_signature',case when v.owner_signed_at is null then null else jsonb_build_object(
      'role','owner','signed_at',v.owner_signed_at,'revision',v.revision,
      'png_data_url','data:image/png;base64,'||replace(encode(v.owner_signature_png,'base64'),chr(10),'')) end,
    'moderator_signature',case when v.moderator_signed_at is null then null else jsonb_build_object(
      'role','moderator','signed_at',v.moderator_signed_at,'revision',v.revision,
      'png_data_url','data:image/png;base64,'||replace(encode(v.moderator_signature_png,'base64'),chr(10),'')) end
  ) else jsonb_build_object('owner_name',v.draft->>'owner_name','moderator_name',v.draft->>'moderator_name',
     'agreement_date',v.draft->>'agreement_date') end;
$fn$;
revoke all on function private_moderator_chat_internal.contract_json(private_moderator_chat_internal.contract_versions,timestamptz,boolean) from public, anon, authenticated;
-- Obtain a verified, current assignment and serialize mutations by locking
-- the roster row. Deleting/replacing the roster row rotates its room.
create or replace function private_moderator_chat_internal.lock_contract_room(p_room_id uuid)
returns table (room_id uuid, owner_id uuid, moderator_id uuid, viewer_role text)
language plpgsql security definer set search_path = '' as $fn$
declare
  live record;
begin
  select a.room_id, a.owner_id, a.moderator_id, a.viewer_role into live
    from private_moderator_chat_internal.current_assignment() a
    join public.admin_users o on o.user_id=a.owner_id
    join public.comment_moderators m
      on m.user_id=a.moderator_id and m.private_chat_room_id=a.room_id
    join auth.users u on u.id=m.user_id and u.email_confirmed_at is not null
    where a.room_id=p_room_id and (u.banned_until is null or u.banned_until <= clock_timestamp())
    for update of m for share of o,u;
  if not found then
    raise exception 'Contract room is unavailable to this account' using errcode='42501';
  end if;
  return query select a.room_id,a.owner_id,a.moderator_id,a.viewer_role
  from private_moderator_chat_internal.current_assignment() a
  where a.room_id=live.room_id and a.owner_id=live.owner_id and a.moderator_id=live.moderator_id;
  if not found then
    raise exception 'Contract assignment has changed' using errcode='42501';
  end if;
end;
$fn$;
revoke all on function private_moderator_chat_internal.lock_contract_room(uuid) from public, anon, authenticated;

create or replace function public.moderator_contract_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $fn$
declare
  a record;
  v private_moderator_chat_internal.contract_versions;
  effective_version private_moderator_chat_internal.contract_versions;
  server_time timestamptz := statement_timestamp();
begin
  select * into a from private_moderator_chat_internal.current_assignment();
  if not found then
    return jsonb_build_object('ready',false,'role',null,'room_id',null,'contract',null,'effective_contract',null,'server_now',server_time);
  end if;
  select * into v from private_moderator_chat_internal.contract_versions cv
    where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.moderator_id=a.moderator_id
    order by cv.revision desc limit 1;
  -- A new draft cannot cancel the current agreement. Only a fully signed
  -- new revision supersedes the preceding fully signed revision.
  select * into effective_version from private_moderator_chat_internal.contract_versions cv
    where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.moderator_id=a.moderator_id
      and cv.activated_at is not null
    order by cv.revision desc limit 1;
  return jsonb_build_object('ready',true,'role',a.viewer_role,'room_id',a.room_id,
    'contract',case when v.revision is null then null else private_moderator_chat_internal.contract_json(v,server_time) end,
    'effective_contract',case when effective_version.revision is null then null
      else private_moderator_chat_internal.contract_json(effective_version,server_time,false) end,
    'server_now',server_time);
end;
$fn$;

create or replace function public.moderator_contract_save(
  p_room_id uuid, p_expected_revision integer, p_draft jsonb, p_confirm_revision boolean default false
)
returns jsonb language plpgsql security definer set search_path = '' as $fn$
declare
  a record;
  v private_moderator_chat_internal.contract_versions;
  normalized jsonb;
begin
  select * into a from private_moderator_chat_internal.lock_contract_room(p_room_id);
  if a.viewer_role is distinct from 'owner' then
    raise exception 'Only the owner may edit the contract' using errcode='42501';
  end if;
  select * into v from private_moderator_chat_internal.contract_versions cv
    where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.moderator_id=a.moderator_id
    order by cv.revision desc limit 1;
  if coalesce(v.revision,0) is distinct from p_expected_revision then
    raise exception 'Contract revision changed' using errcode='40001';
  end if;
  normalized := private_moderator_chat_internal.validate_contract_draft(p_draft);
  if v.draft = normalized then return public.moderator_contract_state(); end if;
  if (v.owner_signed_at is not null or v.moderator_signed_at is not null)
     and p_confirm_revision is not true then
    raise exception 'Confirm creating a new unsigned revision' using errcode='22023';
  end if;
  if normalized->>'term_type' = 'date' and
     private_moderator_chat_internal.contract_expires(normalized,clock_timestamp()) <= clock_timestamp() then
    raise exception 'Fixed expiry date is already past' using errcode='22023';
  end if;
  insert into private_moderator_chat_internal.contract_versions(room_id,owner_id,moderator_id,revision,draft)
    values (a.room_id,a.owner_id,a.moderator_id,coalesce(v.revision,0)+1,normalized);
  return public.moderator_contract_state();
end;
$fn$;

create or replace function public.moderator_contract_sign(
  p_room_id uuid, p_expected_revision integer, p_confirmed boolean, p_signature_png text,
  p_use_existing_signature boolean default false
)
returns jsonb language plpgsql security definer set search_path = '' as $fn$
declare
  a record;
  v private_moderator_chat_internal.contract_versions;
  png bytea;
  signed_at timestamptz;
  due_at timestamptz;
  becomes_active boolean;
begin
  select * into a from private_moderator_chat_internal.lock_contract_room(p_room_id);
  if p_confirmed is not true then
    raise exception 'Explicit consent to sign this version is required' using errcode='22023';
  end if;
  if p_use_existing_signature is true and a.viewer_role <> 'owner' then
    raise exception 'Existing signature reuse is available only to its owner' using errcode='42501';
  end if;
  select * into v from private_moderator_chat_internal.contract_versions cv
    where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.moderator_id=a.moderator_id
    order by cv.revision desc limit 1;
  if v.revision is null or v.revision is distinct from p_expected_revision then
    raise exception 'Contract revision changed' using errcode='40001';
  end if;
  if (a.viewer_role='owner' and v.owner_signed_at is not null)
     or (a.viewer_role='moderator' and v.moderator_signed_at is not null) then
    raise exception 'Your signature is already recorded for this revision' using errcode='40001';
  end if;

  png := private_moderator_chat_internal.validate_contract_png(p_signature_png);
  signed_at := clock_timestamp();
  due_at := private_moderator_chat_internal.contract_expires(v.draft,signed_at);
  if due_at is null or due_at <= signed_at then
    raise exception 'Contract expiry must follow activation' using errcode='22023';
  end if;
  becomes_active := (a.viewer_role='owner' and v.moderator_signed_at is not null)
    or (a.viewer_role='moderator' and v.owner_signed_at is not null);

  if a.viewer_role = 'owner' then
    update private_moderator_chat_internal.contract_versions cv
       set owner_signed_by=auth.uid(),owner_signed_at=signed_at,owner_signature_png=png,
           owner_used_existing_signature=coalesce(p_use_existing_signature,false),
           activated_at=case when becomes_active then signed_at end,
           expires_at=case when becomes_active then due_at end
     where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.revision=v.revision;
  elsif a.viewer_role = 'moderator' then
    update private_moderator_chat_internal.contract_versions cv
       set moderator_signed_by=auth.uid(),moderator_signed_at=signed_at,moderator_signature_png=png,
           activated_at=case when becomes_active then signed_at end,
           expires_at=case when becomes_active then due_at end
     where cv.room_id=a.room_id and cv.owner_id=a.owner_id and cv.revision=v.revision;
  else
    raise exception 'Contract room is unavailable' using errcode='42501';
  end if;
  return public.moderator_contract_state();
end;
$fn$;

create or replace function public.moderator_contract_history(p_limit integer default 20)
returns jsonb language plpgsql stable security definer set search_path = '' as $fn$
declare
  subject uuid := auth.uid();
  a record;
  current_revision integer;
  server_time timestamptz := statement_timestamp();
begin
  if subject is null or coalesce(auth.jwt()->>'is_anonymous','false') = 'true'
     or not exists(select 1 from public.admin_users where user_id=subject) then
    raise exception 'Only the owner may view contract history' using errcode='42501';
  end if;
  select * into a from private_moderator_chat_internal.current_assignment();
  if a.room_id is not null then
    select max(cv.revision) into current_revision from private_moderator_chat_internal.contract_versions cv
      where cv.room_id=a.room_id and cv.owner_id=subject and cv.moderator_id=a.moderator_id;
  end if;
  return coalesce((
    select jsonb_agg(private_moderator_chat_internal.contract_json(v.row_value,server_time,false) order by v.created_at desc,v.revision desc)
    from (
      select cv as row_value,cv.created_at,cv.revision from private_moderator_chat_internal.contract_versions cv
      where cv.owner_id=subject and (cv.owner_signed_at is not null or cv.moderator_signed_at is not null)
        and (cv.room_id,cv.revision) is distinct from (a.room_id,current_revision)
      order by cv.created_at desc,cv.revision desc
      limit least(50,greatest(1,coalesce(p_limit,20)))
    ) v
  ),'[]'::jsonb);
end;
$fn$;

create or replace function public.moderator_contract_history_version(p_room_id uuid,p_revision integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $fn$
declare
  subject uuid := auth.uid();
  v private_moderator_chat_internal.contract_versions;
begin
  if subject is null or coalesce(auth.jwt()->>'is_anonymous','false') = 'true'
     or not exists(select 1 from public.admin_users where user_id=subject) then
    raise exception 'Only the owner may view contract history' using errcode='42501';
  end if;
  select * into v from private_moderator_chat_internal.contract_versions cv
    where cv.owner_id=subject and cv.room_id=p_room_id and cv.revision=p_revision
      and (cv.owner_signed_at is not null or cv.moderator_signed_at is not null);
  if not found then raise exception 'Contract version is not available' using errcode='42501'; end if;
  return private_moderator_chat_internal.contract_json(v,statement_timestamp());
end;
$fn$;

revoke all on function public.moderator_contract_state() from public, anon, authenticated;
revoke all on function public.moderator_contract_save(uuid,integer,jsonb,boolean) from public, anon, authenticated;
revoke all on function public.moderator_contract_sign(uuid,integer,boolean,text,boolean) from public, anon, authenticated;
revoke all on function public.moderator_contract_history(integer) from public, anon, authenticated;
revoke all on function public.moderator_contract_history_version(uuid,integer) from public, anon, authenticated;
grant execute on function public.moderator_contract_state() to authenticated;
grant execute on function public.moderator_contract_save(uuid,integer,jsonb,boolean) to authenticated;
grant execute on function public.moderator_contract_sign(uuid,integer,boolean,text,boolean) to authenticated;
grant execute on function public.moderator_contract_history(integer) to authenticated;
grant execute on function public.moderator_contract_history_version(uuid,integer) to authenticated;
