import type {VisitorComment} from './comments';

/**
 * Preserve the flat root parent_id used by moderation, but render exact reply-to
 * trees. Legacy replies use a name only when there was exactly one prior match.
 * Ambiguous, removed, cross-thread or cyclic targets fall back to the root.
 */
export function orderPublicReplyTree(root:VisitorComment,replies:VisitorComment[]):{reply:VisitorComment;depth:number;targetId:string|null}[]{
 const sorted=[...replies].filter(r=>!r.isDeleted).sort((a,b)=>(Date.parse(a.createdAt)||0)-(Date.parse(b.createdAt)||0)||a.id.localeCompare(b.id));
 const known=new Set([root.id]);
 const names=new Map<string,string[]>();
 const key=(s:string)=>s.trim().toLocaleLowerCase();
 const addName=(r:VisitorComment)=>{const name=key(r.authorName);if(!name||r.isDeleted)return;const ids=names.get(name)||[];ids.push(r.id);names.set(name,ids);};
 addName(root);
 const children=new Map<string,VisitorComment[]>();
 const targets=new Map<string,string>();
 for(const reply of sorted){
  if(known.has(reply.id)||reply.parentId!==root.id)continue;
  let parent=root.id;
  if(reply.replyTargetId){
   if(known.has(reply.replyTargetId)){parent=reply.replyTargetId;targets.set(reply.id,parent);}
  }else if(reply.replyToAuthor){
   const matches=names.get(key(reply.replyToAuthor));
   if(matches?.length===1){parent=matches[0];targets.set(reply.id,parent);}
  }
  const bucket=children.get(parent)||[];bucket.push(reply);children.set(parent,bucket);
  known.add(reply.id);addName(reply);
 }
 const stack=(children.get(root.id)||[]).slice().reverse().map(reply=>({reply,depth:0,targetId:targets.get(reply.id)??null}));
 const result:{reply:VisitorComment;depth:number;targetId:string|null}[]=[];
 while(stack.length){
  const entry=stack.pop()!;
  result.push(entry);
  const branch=children.get(entry.reply.id)||[];
  for(let i=branch.length-1;i>=0;i--)stack.push({reply:branch[i],depth:entry.depth+1,targetId:targets.get(branch[i].id)??null});
 }
 return result;
}
