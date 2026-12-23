import {getCommentsLocalePack} from '@/src/data/commentsTranslations';
import {getCommentUi} from '@/src/data/commentUiTranslations';
import {lazy,Suspense,useState} from 'react';
import {LockKeyhole,MessageCircle} from 'lucide-react';
import {getSupabaseClient} from '@/src/utils/supabaseComments';
import {useLocale} from '@/src/context/PreferencesContext';
import PrivateModeratorChat from './PrivateModeratorChat';
const CommentsSection=lazy(()=>import('@/src/components/CommentsSection'));
const labels={en:['Public comments','Private room'],id:['Komentar publik','Ruang privat'],'zh-CN':['公开评论','私人房间'],ja:['公開コメント','プライベートルーム'],ko:['공개 댓글','비공개 채팅'],ru:['Публичные комментарии','Личная комната']} as const;
export default function OwnerCommentWorkspace({onSignOut,onAdminChange}:{onSignOut:()=>void;onAdminChange:()=>void}){
 const {language}=useLocale(),copy=labels[language]||labels.en,commentCopy=getCommentsLocalePack(language);
 const [tab,setTab]=useState<'comments'|'private'>('comments');
 const client=getSupabaseClient();
 return <div className="owner-comment-workspace"><div className="private-room-tabs" role="group" aria-label={getCommentUi(language).t('workspace')}><button type="button" aria-pressed={tab==='comments'} onClick={()=>setTab('comments')}><MessageCircle size={16}/>{copy[0]}</button><button type="button" aria-pressed={tab==='private'} onClick={()=>setTab('private')}><LockKeyhole size={16}/>{copy[1]}</button></div><div className="owner-comment-panel">{tab==='comments'?<Suspense fallback={<p role="status">{commentCopy.loadingLabel}</p>}><CommentsSection isAdminVerified onAdminSignOut={onSignOut} onAdminChange={onAdminChange}/></Suspense>:client?<PrivateModeratorChat client={client}/>:<p role="alert">{commentCopy.notConfiguredBanner}</p>}</div></div>;
}
