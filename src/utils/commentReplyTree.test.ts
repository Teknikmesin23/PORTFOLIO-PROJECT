import assert from 'node:assert/strict';
import test from 'node:test';
import {orderPublicReplyTree} from './commentReplyTree.ts';
import type {VisitorComment} from './comments.ts';
const make=(id:string,authorName:string,second:number,props:Partial<VisitorComment>={}):VisitorComment=>({
 id,authorName,parentId:'root',replyToAuthor:null,isDeleted:false,isAdmin:false,isPinned:false,pinnedAt:null,message:'fixture',avatarUrl:null,reactions:{like:0,love:0,party:0},createdAt:new Date(Date.UTC(2026,0,1,0,0,second)).toISOString(),...props
});
test('exact target keeps nested replies in parent order even when authors share names',()=>{
 const root=make('root','Root',0,{parentId:null});
 const a=make('a','Same',1,{replyTargetId:'root'});
 const b=make('b','Same',2,{replyTargetId:'root'});
 const child=make('child','Another',3,{replyTargetId:'a'});
 assert.deepEqual(orderPublicReplyTree(root,[b,child,a]).map(x=>[x.reply.id,x.depth]),[['a',0],['child',1],['b',0]]);
});
test('legacy nested attribution only uses unambiguous earlier authors',()=>{
 const root=make('root','Root',0,{parentId:null});
 const a=make('a','One',1,{replyToAuthor:'Root'});
 const child=make('child','Two',2,{replyToAuthor:'One'});
 const duplicate=make('duplicate','One',3,{replyToAuthor:'Root'});
 const ambiguous=make('ambiguous','Three',4,{replyToAuthor:'One'});
 assert.deepEqual(orderPublicReplyTree(root,[a,child,duplicate,ambiguous]).map(x=>[x.reply.id,x.depth]),[['a',0],['child',1],['duplicate',0],['ambiguous',0]]);
});
