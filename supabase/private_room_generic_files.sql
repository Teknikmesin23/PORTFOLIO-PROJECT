-- Unknown formats remain private, download-only binary attachments. Never render executable files.
update storage.buckets set allowed_mime_types=array_append(allowed_mime_types,'application/octet-stream') where id='studio-private-room-media' and not ('application/octet-stream'=any(allowed_mime_types));
create or replace function public.private_moderator_chat_send_media(
 p_room_id uuid,p_message_id uuid,p_path text,p_name text,p_mime text,p_bytes integer,
 p_kind text,p_caption text default null,p_duration_seconds integer default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 scope record; object_row storage.objects; existing public.private_moderator_chat_messages;
 clean_name text;clean_caption text;stored_mime text;stored_size bigint;expected_kind text;
begin
 select a.room_id,a.owner_id,a.viewer_role into scope
 from private_moderator_chat_internal.current_assignment() a
 join public.admin_users o on o.user_id=a.owner_id
 join public.comment_moderators m on m.user_id=a.moderator_id and m.private_chat_room_id=a.room_id
 join auth.users u on u.id=m.user_id
 where a.room_id=p_room_id and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=statement_timestamp())
 for share of o,m,u;
 if not found then raise exception 'Private room unavailable' using errcode='42501'; end if;
 if p_message_id is null or p_path is null or not private_moderator_chat_internal.media_own_path(p_path)
  or split_part(split_part(p_path,'/',3),'.',1)<>p_message_id::text then
  raise exception 'Invalid private attachment path' using errcode='42501';
 end if;
 select * into existing from public.private_moderator_chat_messages where id=p_message_id;
 if found then
  if existing.room_id=scope.room_id and existing.owner_id=scope.owner_id and existing.sender_role=scope.viewer_role and existing.attachment_path=p_path then
   return jsonb_build_object('ok',true,'id',existing.id);
  end if;
  raise exception 'Attachment message unavailable' using errcode='42501';
 end if;
 select * into object_row from storage.objects where bucket_id='studio-private-room-media' and name=p_path for share;
 if not found or coalesce(object_row.owner_id,object_row.owner::text,'')<>auth.uid()::text then
  raise exception 'Upload not authorized or unavailable' using errcode='42501';
 end if;
 stored_mime:=lower(split_part(coalesce(object_row.metadata->>'mimetype',''),';',1));
 if coalesce(object_row.metadata->>'size','') !~ '^[0-9]{1,9}$' then raise exception 'Attachment metadata unavailable' using errcode='22023'; end if;
 stored_size:=(object_row.metadata->>'size')::bigint;
 if stored_size<1 or stored_size>15728640 or p_bytes is distinct from stored_size or p_mime is distinct from stored_mime then
  raise exception 'Attachment size or type invalid' using errcode='22023';
 end if;
 expected_kind:=case
  when stored_mime in ('image/jpeg','image/png','image/webp','image/gif') then 'photo'
  when stored_mime in ('audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/x-wav') then 'voice'
  when stored_mime in ('video/mp4','video/webm') then 'video'
  when stored_mime in ('application/pdf','text/plain','text/csv','application/zip','application/x-zip-compressed','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/octet-stream') then 'file'
  else null end;
 if expected_kind is null or p_kind is distinct from expected_kind then raise exception 'Unsupported attachment' using errcode='22023'; end if;
 if p_caption is not null and char_length(p_caption)>2000 then raise exception 'Caption too long' using errcode='22023'; end if;
 clean_caption:=btrim(coalesce(p_caption,''));
 clean_name:=left(btrim(regexp_replace(coalesce(p_name,''),'[[:cntrl:]/\\]+','_','g')),150);
 if char_length(clean_name)<1 then raise exception 'Invalid filename' using errcode='22023'; end if;
 if p_duration_seconds is not null and (expected_kind<>'voice' or p_duration_seconds not between 1 and 180) then raise exception 'Invalid duration' using errcode='22023'; end if;
 insert into public.private_moderator_chat_messages(id,room_id,owner_id,sender_role,body,attachment_path,attachment_name,attachment_mime,attachment_bytes,attachment_kind,attachment_has_caption,attachment_duration_seconds)
 values(p_message_id,scope.room_id,scope.owner_id,scope.viewer_role,case when char_length(clean_caption)>0 then clean_caption else '[Attachment]' end,
 p_path,clean_name,stored_mime,stored_size::integer,expected_kind,char_length(clean_caption)>0,p_duration_seconds);
 return jsonb_build_object('ok',true,'id',p_message_id);
end $$;
revoke all on function public.private_moderator_chat_send_media(uuid,uuid,text,text,text,integer,text,text,integer) from public,anon,authenticated;
grant execute on function public.private_moderator_chat_send_media(uuid,uuid,text,text,text,integer,text,text,integer) to authenticated;
