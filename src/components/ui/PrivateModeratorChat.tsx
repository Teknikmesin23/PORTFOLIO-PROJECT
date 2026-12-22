import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {LockKeyhole,MessageCircle,RefreshCw,Send,ShieldCheck} from 'lucide-react';
import {useLocale} from '@/src/context/PreferencesContext';

type Role='owner'|'moderator';
type Message={id:string;room_id:string;sender_role:Role;body:string;created_at:string};
type Room={room_id:string;role:Role};
const words={
 en:{title:'Private room',desc:'Owner and active moderator only',inactive:'No active private room. It becomes available when the owner assigns a moderator.',loading:'Checking access…',empty:'Start your private conversation.',placeholder:'Write a private message…',send:'Send',refresh:'Refresh',failed:'Unable to load private chat.',denied:'Private access is no longer available.',owner:'Owner',moderator:'Moderator'},
 id:{title:'Ruang privat',desc:'Hanya pemilik dan moderator aktif',inactive:'Ruang privat belum aktif. Ruang tersedia setelah pemilik menetapkan moderator.',loading:'Memeriksa akses…',empty:'Mulai percakapan privat.',placeholder:'Tulis pesan privat…',send:'Kirim',refresh:'Muat ulang',failed:'Gagal memuat percakapan privat.',denied:'Akses privat tidak lagi tersedia.',owner:'Pemilik',moderator:'Moderator'},
 'zh-CN':{title:'私人房间',desc:'仅限所有者和有效版主',inactive:'没有有效私人房间。所有者指定版主后可用。',loading:'验证权限…',empty:'开始私人对话。',placeholder:'输入私人消息…',send:'发送',refresh:'刷新',failed:'无法加载私人聊天。',denied:'私人权限已失效。',owner:'所有者',moderator:'版主'},
 ja:{title:'プライベートルーム',desc:'所有者と有効なモデレーターのみ',inactive:'有効なルームがありません。所有者がモデレーターを登録後に利用できます。',loading:'アクセス確認中…',empty:'プライベートチャットを開始しましょう。',placeholder:'メッセージを書く…',send:'送信',refresh:'更新',failed:'チャットを読み込めません。',denied:'アクセス権限が失効しました。',owner:'所有者',moderator:'モデレーター'},
 ko:{title:'비공개 채팅',desc:'소유자와 활성화된 관리자만',inactive:'활성 비공개 채팅방이 없습니다. 소유자가 관리자를 지정하면 사용할 수 있습니다.',loading:'권한 확인 중…',empty:'비공개 대화를 시작하세요.',placeholder:'메시지 작성…',send:'전송',refresh:'새로 고침',failed:'채팅을 불러올 수 없습니다.',denied:'비공개 권한이 종료되었습니다.',owner:'소유자',moderator:'관리자'},
 ru:{title:'Личная комната',desc:'Только владелец и активный модератор',inactive:'Нет активной личной комнаты. Она появится после назначения модератора.',loading:'Проверка доступа…',empty:'Начните личный разговор.',placeholder:'Напишите личное сообщение…',send:'Отправить',refresh:'Обновить',failed:'Не удалось загрузить чат.',denied:'Личный доступ больше недоступен.',owner:'Владелец',moderator:'Модератор'}
} as const;
const isRole=(role:unknown):role is Role=>role==='owner'||role==='moderator';
export default function PrivateModeratorChat({client}:{client:SupabaseClient}){
 const {language}=useLocale(),copy=words[language]||words.en;
 const activeLabel=({en:'Room active',id:'Ruang aktif','zh-CN':'房间已启用',ja:'ルーム有効',ko:'활성 채팅방',ru:'Комната активна'} as const)[language]||'Room active';
 const [room,setRoom]=useState<Room|null>(null),[ready,setReady]=useState(false),[loading,setLoading]=useState(true),[messages,setMessages]=useState<Message[]>([]),[draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const authUserRef=useRef<string|null>(null);
 const sequence=useRef(0),roomRef=useRef<Room|null>(null),sendLock=useRef(false),feedRef=useRef<HTMLDivElement|null>(null);
 const clear=useCallback(()=>{roomRef.current=null;setRoom(null);setMessages([]);setDraft('');setReady(false);},[]);
 const refresh=useCallback(async()=>{
  const task=++sequence.current;
  try{
   const state=await client.rpc('private_moderator_chat_state');
   if(task!==sequence.current)return;
   if(state.error||state.data?.ready!==true||!isRole(state.data?.role)||typeof state.data?.room_id!=='string'){clear();setError(state.error?copy.failed:'');return;}
   const current:Room={room_id:state.data.room_id,role:state.data.role};
   const changed=roomRef.current?.room_id!==current.room_id||roomRef.current?.role!==current.role;
   if(changed){setMessages([]);setDraft('');roomRef.current=current;setRoom(current);}
   const result=await client.from('private_moderator_chat_messages').select('id,room_id,sender_role,body,created_at').eq('room_id',current.room_id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(100);
   if(task!==sequence.current)return;
   if(result.error){clear();setError(copy.denied);return;}
   setMessages((result.data||[]).filter(x=>x.room_id===current.room_id&&isRole(x.sender_role)).reverse() as Message[]);
   setReady(true);setError('');
  }catch{if(task===sequence.current){clear();setError(copy.failed);}}
  finally{if(task===sequence.current)setLoading(false);}
 },[client,clear,copy.failed,copy.denied]);
 useEffect(()=>{void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void refresh();},10000);
  const onFocus=()=>{if(document.visibilityState==='visible')void refresh();};
  document.addEventListener('visibilitychange',onFocus);
  const {data:authListener}=client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){authUserRef.current=null;sequence.current++;clear();setLoading(false);}else if(event==='SIGNED_IN'||event==='INITIAL_SESSION'){const uid=session?.user.id||null;if(uid!==authUserRef.current){authUserRef.current=uid;sequence.current++;clear();setLoading(true);}if(uid)window.setTimeout(()=>void refresh(),0);}else if(event==='TOKEN_REFRESHED')window.setTimeout(()=>void refresh(),0);});
  return()=>{sequence.current++;window.clearInterval(timer);document.removeEventListener('visibilitychange',onFocus);authListener.subscription.unsubscribe();};
 },[client,clear,refresh]);
 useEffect(()=>{if(!room||!ready)return;const channel=client.channel('private-moderator-room-'+room.room_id).on('postgres_changes',{event:'INSERT',schema:'public',table:'private_moderator_chat_messages',filter:'room_id=eq.'+room.room_id},()=>{if(document.visibilityState==='visible')void refresh();}).subscribe();return()=>{void client.removeChannel(channel);};},[client,room,ready,refresh]);
 useEffect(()=>{const feed=feedRef.current;if(feed)feed.scrollTop=feed.scrollHeight;},[messages.length]);
 const send=async(e:FormEvent)=>{e.preventDefault();const body=draft.trim(),current=roomRef.current;if(!current||!ready||sendLock.current||!body||body.length>2000)return;
  sendLock.current=true;setBusy(true);setError('');
  try{
   const check=await client.rpc('private_moderator_chat_state');
   if(check.error||check.data?.ready!==true||check.data.room_id!==current.room_id||check.data.role!==current.role){clear();setError(copy.denied);return;}
   const result=await client.rpc('private_moderator_chat_send',{p_room_id:current.room_id,p_body:body});
   if(result.error){if(result.error.code==='42501'){clear();setError(copy.denied);}else setError(copy.failed);return;}
   setDraft('');await refresh();
  }catch{setError(copy.failed);}finally{sendLock.current=false;setBusy(false);}
 };
 return <section className="private-studio-room" aria-label={copy.title}>
  <header className="private-room-header"><span className="private-room-lock"><LockKeyhole size={18}/></span><div><strong>{copy.title}</strong><small>{copy.desc}</small></div>{ready&&room&&<span className="private-room-active" role="status"><span aria-hidden="true"/>{activeLabel}</span>}<button type="button" className="liquid-glass-pill-btn" title={copy.refresh} aria-label={copy.refresh} onClick={()=>void refresh()}><RefreshCw size={16}/></button></header>
  {loading?<div className="private-room-empty" role="status">{copy.loading}</div>:!ready||!room?<div className="private-room-empty"><LockKeyhole size={30}/><p>{error||copy.inactive}</p></div>:<>
   <div ref={feedRef} className="private-room-feed" role="log" aria-live="polite">{messages.length===0?<div className="private-room-empty"><MessageCircle size={26}/><p>{copy.empty}</p></div>:messages.map(m=><article className={'private-room-message '+(m.sender_role===room.role?'is-mine':'')+' role-'+m.sender_role} key={m.id}><div className="private-room-author"><ShieldCheck size={13}/>{m.sender_role==='owner'?copy.owner:copy.moderator}<time>{new Date(m.created_at).toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit'})}</time></div><p>{m.body}</p></article>)}</div>
   {error&&<p className="private-room-error" role="alert">{error}</p>}
   <form className="private-room-compose" onSubmit={send}><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder={copy.placeholder} aria-label={copy.placeholder} maxLength={2000} rows={1} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send(e);}}} disabled={busy}/><button type="submit" className="private-room-send" title={copy.send} aria-label={copy.send} disabled={busy||!draft.trim()}><Send size={17}/></button></form>
  </>}
 </section>;
}
