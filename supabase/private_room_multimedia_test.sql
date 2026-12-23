begin;
do $$
declare room uuid;owner_uid uuid;mod_uid uuid;test_id uuid:=gen_random_uuid();path text;result jsonb;
begin
 select m.private_chat_room_id,m.user_id,a.user_id into room,mod_uid,owner_uid from public.comment_moderators m cross join public.admin_users a;
 if room is null then raise exception 'No current room for fixture';end if;
 path:=room::text||'/'||owner_uid::text||'/'||test_id::text||'.pdf';
 perform set_config('studio.test.path',path,true);
 perform set_config('studio.test.id',test_id::text,true);
 perform set_config('studio.test.owner',owner_uid::text,true);
 perform set_config('studio.test.mod',mod_uid::text,true);
 perform set_config('request.jwt.claim.sub',owner_uid::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',owner_uid,'role','authenticated','is_anonymous',false)::text,true);
 if not private_moderator_chat_internal.media_own_path(path) or private_moderator_chat_internal.media_read_allowed(path) then raise exception 'Pending rights incorrect';end if;
 -- Metadata-only fixture, deliberately rolled back; no bytes or live message changes.
 insert into storage.objects(bucket_id,name,owner,owner_id,metadata) values('studio-private-room-media',path,owner_uid,owner_uid::text,jsonb_build_object('size',128,'mimetype','application/pdf'));
 begin perform public.private_moderator_chat_send_media(room,test_id,path,'Test fixture.pdf','application/pdf',129,'file',null,null);raise exception 'Wrong size was allowed'; exception when invalid_parameter_value then null;end;
 result:=public.private_moderator_chat_send_media(room,test_id,path,'Test fixture.pdf','application/pdf',128,'file',null,null);
 if result->>'ok'<>'true' then raise exception 'Attachment send failed';end if;
 if not private_moderator_chat_internal.media_read_allowed(path) then raise exception 'Owner read denied';end if;
 perform set_config('request.jwt.claim.sub',mod_uid::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',mod_uid,'role','authenticated','is_anonymous',false)::text,true);
 if not private_moderator_chat_internal.media_read_allowed(path) or private_moderator_chat_internal.media_own_path(path) then raise exception 'Recipient permissions wrong';end if;
 begin perform public.private_moderator_chat_send_media(room,test_id,path,'Test fixture.pdf','application/pdf',128,'file',null,null);raise exception 'Moderator reused owner path';exception when insufficient_privilege then null;end;
end $$;

set local role authenticated;
do $$
declare path text:=current_setting('studio.test.path');mid uuid:=current_setting('studio.test.id')::uuid;other uuid:=gen_random_uuid();
begin
 perform set_config('storage.operation','storage.object.get_authenticated',true);
 if (select count(*) from storage.objects where bucket_id='studio-private-room-media' and name=path)<>1 then raise exception 'Room participant download RLS failed';end if;
 if not exists(select 1 from public.private_moderator_chat_messages where id=mid and attachment_path=path) then raise exception 'Recipient message RLS failed';end if;
 perform set_config('storage.operation','storage.object.sign',true);
 if exists(select 1 from storage.objects where bucket_id='studio-private-room-media' and name=path) then raise exception 'Signed bearer URL authorization exposed';end if;
 perform set_config('storage.operation','storage.object.list',true);
 if exists(select 1 from storage.objects where bucket_id='studio-private-room-media' and name=path) then raise exception 'List authorization exposed';end if;
 perform set_config('storage.operation','storage.object.get_authenticated',true);
 perform set_config('request.jwt.claim.sub',other::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',other,'role','authenticated','is_anonymous',false)::text,true);
 if exists(select 1 from storage.objects where bucket_id='studio-private-room-media' and name=path) then raise exception 'Nonparticipant download allowed';end if;
 if exists(select 1 from public.private_moderator_chat_messages where id=mid) then raise exception 'Nonparticipant message allowed';end if;
end $$;
reset role;
select 'Private attachment RLS checks passed; synthetic fixture rolled back' as result;
rollback;