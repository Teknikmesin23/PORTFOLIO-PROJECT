begin;
do $$
declare room uuid;owner_uid uuid;mod_uid uuid;fixture uuid:=gen_random_uuid();path text;
begin
 select m.private_chat_room_id,a.user_id,m.user_id into room,owner_uid,mod_uid from public.comment_moderators m cross join public.admin_users a;
 if room is null then raise exception 'No active room';end if;
 perform set_config('request.jwt.claim.sub',mod_uid::text,true);perform set_config('request.jwt.claims',jsonb_build_object('sub',mod_uid,'role','authenticated','is_anonymous',false)::text,true);
 begin perform public.private_room_clear_history(room,true);raise exception 'Moderator clear was allowed';exception when insufficient_privilege then null;end;
 begin perform public.private_room_pending_media_purge(room);raise exception 'Moderator purge was allowed';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',owner_uid::text,true);perform set_config('request.jwt.claims',jsonb_build_object('sub',owner_uid,'role','authenticated','is_anonymous',false)::text,true);
 begin perform public.private_room_clear_history(room,false);raise exception 'Unconfirmed clear was allowed';exception when invalid_parameter_value then null;end;
 -- Test redaction mechanism on one synthetic row only, never existing history.
 path:=room::text||'/'||owner_uid::text||'/'||fixture::text||'.pdf';
 insert into storage.objects(bucket_id,name,owner,owner_id,metadata) values('studio-private-room-media',path,owner_uid,owner_uid::text,jsonb_build_object('size',128,'mimetype','application/pdf'));
 perform public.private_moderator_chat_send_media(room,fixture,path,'Synthetic history test.pdf','application/pdf',128,'file','synthetic redaction fixture',null);
 insert into private_moderator_chat_internal.media_purge_queue(path,room_id,owner_id) values(path,room,owner_uid);
 update public.private_moderator_chat_messages set cleared_at=clock_timestamp(),body='[cleared]',attachment_path=null,attachment_name=null,attachment_mime=null,attachment_bytes=null,attachment_kind=null,attachment_has_caption=false,attachment_duration_seconds=null where id=fixture;
 if private_moderator_chat_internal.media_read_allowed(path) or not private_moderator_chat_internal.media_purge_allowed(path) then raise exception 'Redaction/purge authorization incorrect';end if;
 perform set_config('studio.test.id',fixture::text,true);
 perform set_config('studio.test.path',path,true);
 perform set_config('studio.test.owner',owner_uid::text,true);
 perform set_config('studio.test.mod',mod_uid::text,true);
end $$;
set local role authenticated;
do $$declare path text:=current_setting('studio.test.path');uid text;fixture uuid:=current_setting('studio.test.id')::uuid;begin
 foreach uid in array array[current_setting('studio.test.owner'),current_setting('studio.test.mod')] loop
 perform set_config('request.jwt.claim.sub',uid,true);perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'role','authenticated','is_anonymous',false)::text,true);
 if exists(select 1 from public.private_moderator_chat_messages where id=fixture)then raise exception 'Cleared message visible';end if;
 perform set_config('storage.operation','object.get_authenticated_info',true);
 if exists(select 1 from storage.objects where bucket_id='studio-private-room-media' and name=path) then raise exception 'Cleared attachment readable';end if;
 perform set_config('storage.operation','storage.object.delete_many',true);
 if (exists(select 1 from storage.objects where bucket_id='studio-private-room-media' and name=path)) is distinct from (uid=current_setting('studio.test.owner')) then raise exception 'Purge ownership fails';end if;
 end loop;
end $$;
reset role;
select 'Clear permission, verified redaction fixture, and queued owner-only purge passed; rollback follows' as result;
rollback;