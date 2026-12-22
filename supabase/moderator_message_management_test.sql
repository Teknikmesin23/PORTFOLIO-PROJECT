begin;
do $$
declare mid uuid; aid uuid; guest uuid:=gen_random_uuid(); owner_reply uuid:=gen_random_uuid(); owner_root uuid:=gen_random_uuid(); own_id uuid; other_id uuid; rejected boolean;
begin
 select user_id into mid from public.comment_moderators limit 1;
 select user_id into aid from public.admin_users limit 1;
 if mid is null or aid is null then raise exception 'Test requires configured roles'; end if;
 -- All fixtures are synthetic and rolled back; no existing message IDs used.
 insert into public.comments(id,author_name,message,is_admin) values(guest,'Synthetic visitor test','Test visitor',false),(owner_root,'Synthetic owner test','Protected owner root',true);
 insert into public.comments(id,parent_id,author_name,message,is_admin) values(owner_reply,guest,'Synthetic owner test','Protected owner reply',true);
 perform set_config('request.jwt.claim.sub',mid::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',mid,'role','authenticated','is_anonymous',false)::text,true);
 own_id:=(public.moderator_reply_comment('Synthetic moderation fixture',guest)->'comment'->>'id')::uuid;
 other_id:=(public.moderator_reply_comment('Synthetic previous moderator fixture',guest)->'comment'->>'id')::uuid;
 update private_moderator_chat_internal.comment_authorship set author_user_id=gen_random_uuid() where comment_id=other_id;
 if not (own_id=any(public.moderator_owned_comment_ids())) or other_id=any(public.moderator_owned_comment_ids()) then raise exception 'Author attribution test failed'; end if;
 foreach rejected in array array[false] loop
  begin perform public.moderator_manage_comment(owner_root,'delete'); raise exception 'Admin root deleted'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_manage_comment(owner_reply,'delete'); raise exception 'Admin reply deleted'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_manage_comment(owner_root,'pin',null,true); raise exception 'Admin pin changed'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_manage_comment(owner_reply,'edit','no'); raise exception 'Admin reply edited'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_manage_comment(other_id,'delete'); raise exception 'Previous moderator deleted'; exception when insufficient_privilege then null; end;
  begin perform public.moderator_manage_comment(guest,'edit','no'); raise exception 'Visitor identity edited'; exception when insufficient_privilege then null; end;
 end loop;
 perform public.moderator_manage_comment(own_id,'edit','Synthetic edited');
 if not exists(select 1 from public.comments where id=own_id and message='Synthetic edited') then raise exception 'Own edit failed'; end if;
 perform public.moderator_manage_comment(guest,'pin',null,true);
 if not exists(select 1 from public.comments where id=guest and is_pinned) then raise exception 'Visitor pin failed'; end if;
 perform public.moderator_manage_comment(own_id,'delete');
 perform public.moderator_manage_comment(guest,'delete');
 if not exists(select 1 from public.comments where id=owner_reply and is_admin and not is_deleted and message='Protected owner reply') then raise exception 'Admin child was lost'; end if;
 if not exists(select 1 from public.comments where id=owner_root and is_admin and not is_deleted and message='Protected owner root') then raise exception 'Admin root was lost'; end if;
 if (select count(*) from public.comments where id in (guest,own_id) and is_deleted)<>2 then raise exception 'Moderation deletion failed'; end if;
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true);
 begin perform public.moderator_manage_comment(other_id,'delete'); raise exception 'Nonmoderator allowed'; exception when insufficient_privilege then null; end;
 raise notice 'All synthetic moderator protection checks passed';
end $$;
select 'moderator permission scenarios passed; rollback follows' as result;
rollback;