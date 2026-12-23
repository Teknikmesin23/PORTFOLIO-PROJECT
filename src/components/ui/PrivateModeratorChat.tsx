import {getCommentUi} from '@/src/data/commentUiTranslations';
import {useTypewriterPlaceholder} from '@/src/utils/useTypewriterPlaceholder';
import {lazy,Suspense,useCallback,useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import * as Popover from '@radix-ui/react-popover';
import {ArrowDownToLine,ArrowUp,BadgeCheck,FileText,ImagePlus,LockKeyhole,MessageCircle,Mic,Paperclip,Play,RefreshCw,Search,Smile,Square,Video,X,Loader2,Headphones,ChevronUp,Trash2,Maximize2,AlertCircle} from 'lucide-react';
import {useLocale} from '@/src/context/PreferencesContext';
import {getCommentsLocalePack} from '@/src/data/commentsTranslations';
import {ADMIN_AVATAR_URL,ADMIN_DISPLAY_NAME,getAuthorInitials,insertEmojiAtCursor,sanitizeAvatarUrl} from '@/src/utils/comments';
import './private-room-multimedia.css';
import './moderator-identity.css';
const EmojiPicker=lazy(()=>import('./IosEmojiPicker'));

type Role='owner'|'moderator';
type Kind='photo'|'voice'|'video'|'file';
type Message={id:string;room_id:string;sender_role:Role;body:string;created_at:string;attachment_path:string|null;attachment_name:string|null;attachment_mime:string|null;attachment_bytes:number|null;attachment_kind:Kind|null;attachment_has_caption:boolean;attachment_duration_seconds:number|null};
type Room={room_id:string;role:Role;moderatorName:string;moderatorAvatar:string|null};
type Pending={id:string;blob:Blob;name:string;mime:string;kind:Kind;ext:string;duration?:number;uploaded?:boolean};
const BUCKET='studio-private-room-media',LIMIT=15*1024*1024,MAX_VOICE_SECONDS=180;
const columns='id,room_id,sender_role,body,created_at,attachment_path,attachment_name,attachment_mime,attachment_bytes,attachment_kind,attachment_has_caption,attachment_duration_seconds';
const words={
 en:{title:'Private room',desc:'Owner and active moderator only',inactive:'No active private room. It becomes available when the owner assigns a moderator.',loading:'Checking access…',empty:'Start your private conversation.',placeholder:'Write a private message…',send:'Send',refresh:'Refresh',failed:'Unable to load private chat.',denied:'Private access is no longer available.',owner:'Owner',moderator:'Moderator'},
 id:{title:'Ruang privat',desc:'Hanya pemilik dan moderator aktif',inactive:'Ruang privat belum aktif. Ruang tersedia setelah pemilik menetapkan moderator.',loading:'Memeriksa akses…',empty:'Mulai percakapan privat.',placeholder:'Tulis pesan privat…',send:'Kirim',refresh:'Muat ulang',failed:'Gagal memuat percakapan privat.',denied:'Akses privat tidak lagi tersedia.',owner:'Pemilik',moderator:'Moderator'},
 'zh-CN':{title:'私人房间',desc:'仅限所有者和有效版主',inactive:'没有有效私人房间。所有者指定版主后可用。',loading:'验证权限…',empty:'开始私人对话。',placeholder:'输入私人消息…',send:'发送',refresh:'刷新',failed:'无法加载私人聊天。',denied:'私人权限已失效。',owner:'所有者',moderator:'版主'},
 ja:{title:'プライベートルーム',desc:'所有者と有効なモデレーターのみ',inactive:'有効なルームがありません。所有者がモデレーターを登録後に利用できます。',loading:'アクセス確認中…',empty:'プライベートチャットを開始しましょう。',placeholder:'メッセージを書く…',send:'送信',refresh:'更新',failed:'チャットを読み込めません。',denied:'アクセス権限が失効しました。',owner:'所有者',moderator:'モデレーター'},
 ko:{title:'비공개 채팅',desc:'소유자와 활성화된 관리자만',inactive:'활성 비공개 채팅방이 없습니다. 소유자가 관리자를 지정하면 사용할 수 있습니다.',loading:'권한 확인 중…',empty:'비공개 대화를 시작하세요.',placeholder:'메시지 작성…',send:'전송',refresh:'새로 고침',failed:'채팅을 불러올 수 없습니다.',denied:'비공개 권한이 종료되었습니다.',owner:'소유자',moderator:'관리자'},
 ru:{title:'Личная комната',desc:'Только владелец и активный модератор',inactive:'Нет активной личной комнаты. Она появится после назначения модератора.',loading:'Проверка доступа…',empty:'Начните личный разговор.',placeholder:'Напишите личное сообщение…',send:'Отправить',refresh:'Обновить',failed:'Не удалось загрузить чат.',denied:'Личный доступ больше недоступен.',owner:'Владелец',moderator:'Модератор'}
} as const;

const mediaWords={
 en:['Attach file','Photo','Voice note','Emoji','Stop recording','Cancel recording','Recording','Allow microphone access or attach an audio file. Open Studio directly in Chrome if recording is blocked.','Unsupported or oversized file. Maximum 15 MB.','Attachment upload/send failed. Your draft is kept; try again.','Download','Open photo','Play audio','Play video','Loading media…','Media could not be loaded.','Remove attachment','Search messages','No matching messages','Earlier messages','Today','Voice recording ready','Preparing microphone…','Only the active room participants can open attachments.','Record voice note'],
 id:['Lampirkan file','Foto','Pesan suara','Emoji','Hentikan rekaman','Batalkan rekaman','Merekam','Izinkan mikrofon atau lampirkan file audio. Buka Studio langsung di Chrome jika perekaman diblokir.','File tidak didukung atau terlalu besar. Maksimal 15 MB.','Gagal mengunggah/mengirim lampiran. Draf tetap tersimpan; coba lagi.','Unduh','Buka foto','Putar audio','Putar video','Memuat media…','Media gagal dimuat.','Hapus lampiran','Cari pesan','Tidak ada pesan yang cocok','Pesan sebelumnya','Hari ini','Rekaman suara siap','Menyiapkan mikrofon…','Lampiran hanya dapat dibuka peserta room yang aktif.','Rekam pesan suara'],
 "zh-CN":["附加文件","照片","语音消息","表情","停止录音","取消录音","录音中","请授予麦克风权限或附加音频文件。如果录音被阻止，请在 Chrome 中直接打开工作室。","不支持的文件或文件过大。最大 15 MB。","附件上传或发送失败。草稿已保留，请重试。","下载","打开照片","播放音频","播放视频","正在加载媒体…","媒体无法加载。","移除附件","搜索消息","没有匹配的消息","更早的消息","今天","录音已就绪","正在准备麦克风…","只有当前房间的参与者可以打开附件。","录制语音消息"],
 "ja":["ファイルを添付","写真","音声メッセージ","絵文字","録音を停止","録音をキャンセル","録音中","マイクへのアクセスを許可するか、音声ファイルを添付してください。録音がブロックされた場合は、Chrome で直接スタジオを開いてください。","未対応のファイル、またはサイズ超過（最大15 MB）。","添付ファイルのアップロードまたは送信に失敗しました。下書きは保存されています。再試行してください。","ダウンロード","写真を開く","音声を再生","動画を再生","メディアを読み込み中…","メディアを読み込めませんでした。","添付を削除","メッセージを検索","一致するメッセージがありません","以前のメッセージ","今日","録音の準備ができました","マイクを準備中…","現在のルームの参加者だけが添付ファイルを開けます。","音声メッセージを録音"],
 "ko":["파일 첨부","사진","음성 메시지","이모지","녹음 중지","녹음 취소","녹음 중","마이크 권한을 허용하거나 오디오 파일을 첨부하세요. 녹음이 차단되면 Chrome에서 스튜디오를 직접 여세요.","지원되지 않거나 너무 큰 파일입니다. 최대 15 MB.","첨부 파일 업로드 또는 전송에 실패했습니다. 초안은 유지됩니다. 다시 시도하세요.","다운로드","사진 열기","오디오 재생","동영상 재생","미디어 불러오는 중…","미디어를 불러올 수 없습니다.","첨부 삭제","메시지 검색","일치하는 메시지가 없습니다","이전 메시지","오늘","녹음 완료","마이크 준비 중…","현재 채팅방 참가자만 첨부 파일을 열 수 있습니다.","음성 메시지 녹음"],
 "ru":["Прикрепить файл","Фото","Голосовое сообщение","Эмодзи","Остановить запись","Отменить запись","Запись","Разрешите доступ к микрофону или прикрепите аудиофайл. Если запись заблокирована, откройте студию напрямую в Chrome.","Файл не поддерживается или слишком большой. Максимум 15 МБ.","Не удалось загрузить или отправить вложение. Черновик сохранён; попробуйте снова.","Скачать","Открыть фото","Воспроизвести аудио","Воспроизвести видео","Загрузка медиа…","Не удалось загрузить медиа.","Удалить вложение","Поиск сообщений","Нет подходящих сообщений","Предыдущие сообщения","Сегодня","Голосовая запись готова","Подготовка микрофона…","Открыть вложения могут только действующие участники комнаты.","Записать голосовое сообщение"]
} as const;
const clearWords={
 en:{clear:'Clear history',confirm:'Clear the entire private conversation for both accounts?',warning:'All sent messages and shared attachments will be removed from the room. This cannot be undone. Copies already downloaded on devices are not affected.',cancel:'Cancel',confirmButton:'Clear all history',done:'History cleared.',pending:'History cleared. File cleanup is pending; attachments are no longer accessible.',retry:'Retry file cleanup',failed:'Could not clear history. No completion has been confirmed.',cleanup:'Removing attachments…'},
 id:{clear:'Hapus riwayat',confirm:'Hapus seluruh percakapan privat untuk kedua akun?',warning:'Semua pesan dan lampiran yang terkirim akan dihapus dari room. Tindakan ini tidak dapat dibatalkan. Salinan yang sudah diunduh tidak ikut terhapus.',cancel:'Batal',confirmButton:'Hapus semua riwayat',done:'Riwayat berhasil dihapus.',pending:'Riwayat dihapus. Pembersihan file masih tertunda dan lampiran tidak dapat diakses.',retry:'Ulangi pembersihan file',failed:'Riwayat gagal dihapus. Penghapusan belum terkonfirmasi.',cleanup:'Membersihkan lampiran…'},
 "zh-CN":{"clear":"清除历史记录","confirm":"清除两个账户的整个私人会话？","warning":"房间中的所有已发送消息和共享附件将被移除。此操作无法撤销。已下载到设备的副本不受影响。","cancel":"取消","confirmButton":"清除全部历史记录","done":"历史记录已清除。","pending":"历史记录已清除。文件清理仍在进行，附件已无法访问。","retry":"重试文件清理","failed":"无法清除历史记录，尚未确认完成。","cleanup":"正在移除附件…"},
 "ja":{"clear":"履歴を消去","confirm":"両方のアカウントのプライベート会話をすべて消去しますか？","warning":"送信済みメッセージと共有された添付ファイルはすべてルームから削除されます。この操作は元に戻せません。端末にダウンロード済みのコピーには影響しません。","cancel":"キャンセル","confirmButton":"すべての履歴を消去","done":"履歴を消去しました。","pending":"履歴を消去しました。ファイルの削除は処理中で、添付ファイルにはアクセスできません。","retry":"ファイルの削除を再試行","failed":"履歴を消去できませんでした。完了は確認されていません。","cleanup":"添付ファイルを削除中…"},
 "ko":{"clear":"대화 기록 지우기","confirm":"두 계정의 비공개 대화 기록을 모두 지우시겠습니까?","warning":"채팅방에서 전송된 모든 메시지와 공유 첨부 파일이 제거됩니다. 되돌릴 수 없습니다. 기기에 다운로드된 사본에는 영향을 주지 않습니다.","cancel":"취소","confirmButton":"모든 기록 지우기","done":"대화 기록을 지웠습니다.","pending":"기록을 지웠습니다. 파일 정리가 진행 중이며 첨부 파일에 접근할 수 없습니다.","retry":"파일 정리 재시도","failed":"기록을 지울 수 없습니다. 완료가 확인되지 않았습니다.","cleanup":"첨부 파일 제거 중…"},
 "ru":{"clear":"Очистить историю","confirm":"Очистить всю личную переписку для обоих аккаунтов?","warning":"Все отправленные сообщения и общие вложения будут удалены из комнаты. Это действие необратимо. Уже скачанные на устройства копии не затрагиваются.","cancel":"Отмена","confirmButton":"Очистить всю историю","done":"История очищена.","pending":"История очищена. Очистка файлов ещё не завершена; вложения недоступны.","retry":"Повторить очистку файлов","failed":"Не удалось очистить историю. Завершение не подтверждено.","cleanup":"Удаление вложений…"}
} as const;
const isRole=(role:unknown):role is Role=>role==='owner'||role==='moderator';
const kinds:Record<string,{kind:Kind;ext:string}>={
 'image/jpeg':{kind:'photo',ext:'jpg'},'image/png':{kind:'photo',ext:'png'},'image/webp':{kind:'photo',ext:'webp'},'image/gif':{kind:'photo',ext:'gif'},
 'audio/webm':{kind:'voice',ext:'webm'},'audio/ogg':{kind:'voice',ext:'ogg'},'audio/mp4':{kind:'voice',ext:'m4a'},'audio/mpeg':{kind:'voice',ext:'mp3'},'audio/wav':{kind:'voice',ext:'wav'},'audio/x-wav':{kind:'voice',ext:'wav'},
 'video/mp4':{kind:'video',ext:'mp4'},'video/webm':{kind:'video',ext:'webm'},
 'application/pdf':{kind:'file',ext:'pdf'},'text/plain':{kind:'file',ext:'txt'},'text/csv':{kind:'file',ext:'csv'},
 'application/octet-stream':{kind:'file',ext:'bin'},'application/zip':{kind:'file',ext:'zip'},'application/x-zip-compressed':{kind:'file',ext:'zip'},
 'application/msword':{kind:'file',ext:'doc'},'application/vnd.openxmlformats-officedocument.wordprocessingml.document':{kind:'file',ext:'docx'},
 'application/vnd.ms-excel':{kind:'file',ext:'xls'},'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':{kind:'file',ext:'xlsx'},
 'application/vnd.ms-powerpoint':{kind:'file',ext:'ppt'},'application/vnd.openxmlformats-officedocument.presentationml.presentation':{kind:'file',ext:'pptx'}
};
const accept=Object.keys(kinds).join(',')+',.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.m4a,.mp3,.wav,.ogg,.webm,.mp4';
const normalMime=(v:string)=>v.toLowerCase().split(';')[0].trim();
const bytesLabel=(bytes:number)=>bytes<1024?bytes+' B':bytes<1024*1024?(bytes/1024).toFixed(0)+' KB':(bytes/1024/1024).toFixed(1)+' MB';
const timeLabel=(n:number)=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const cleanName=(s:string)=>s.replace(/[\u0000-\u001f\u007f/\\]/g,'_').slice(0,150).trim()||'Attachment';
function toPending(blob:Blob,name:string,duration?:number):Pending|null{
 const ext=name.toLowerCase().split('.').pop()||'';
 let mime=normalMime(blob.type);
 if(!mime||mime==='application/octet-stream')mime=Object.entries(kinds).find(([,v])=>v.ext===ext)?.[0]||'';
 if(!kinds[mime])mime='application/octet-stream';const k=kinds[mime];if(blob.size<1||blob.size>LIMIT)return null;
 return {id:crypto.randomUUID(),blob:new Blob([blob],{type:mime}),name:cleanName(name),mime,kind:k.kind,ext:k.ext,duration};
}
function PeerAvatar({name,url,role}:{name:string;url:string|null;role:Role}){
 const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[url]);
 return <span className="pr-avatar" data-avatar-role={role}>{url&&!failed?<img src={url} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:getAuthorInitials(name)}</span>;
}
function AttachmentIcon({kind,size=23}:{kind:Kind;size?:number}){return kind==='photo'?<ImagePlus size={size}/>:kind==='voice'?<Headphones size={size}/>:kind==='video'?<Video size={size}/>:<FileText size={size}/>;}
function RoomAttachment({client,message,labels}:{client:SupabaseClient;message:Message;labels:typeof mediaWords[keyof typeof mediaWords]}){
 const [url,setUrl]=useState<string|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(false);
 const alive=useRef(true),urlRef=useRef<string|null>(null),lock=useRef(false),cardRef=useRef<HTMLDivElement|null>(null);
 const path=message.attachment_path,kind=message.attachment_kind,name=message.attachment_name||'Attachment',mime=message.attachment_mime||'';
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;if(urlRef.current)URL.revokeObjectURL(urlRef.current);urlRef.current=null;};},[path]);
 const open=async(download=false)=>{if(!path||lock.current||!kind||!kinds[mime])return;lock.current=true;setLoading(true);setError(false);
  try{
   // Authenticated download, never a public or signed bearer URL.
   const result=await client.storage.from(BUCKET).download(path);
   if(!alive.current)return;if(result.error||!result.data||result.data.size>LIMIT)throw Error();
   const blob=new Blob([result.data],{type:mime});
   const local=URL.createObjectURL(blob);
   if(download){const a=document.createElement('a');a.href=local;a.download=cleanName(name);a.rel='noopener';document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(local),1000);}
   else{if(urlRef.current)URL.revokeObjectURL(urlRef.current);urlRef.current=local;setUrl(local);}
  }catch{if(alive.current)setError(true);}finally{lock.current=false;if(alive.current)setLoading(false);}
 };
 useEffect(()=>{if(kind!=='photo'||!path||(message.attachment_bytes??LIMIT)>512*1024||!cardRef.current||typeof IntersectionObserver==='undefined')return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();if(!urlRef.current)void open(false);}});observer.observe(cardRef.current);return()=>observer.disconnect();},[path,kind,message.attachment_bytes]);
 if(!path||!kind||!kinds[mime])return null;
 const openLabel=kind==='photo'?labels[11]:kind==='voice'?labels[12]:kind==='video'?labels[13]:labels[10];
 return <div ref={cardRef} className={'pr-attachment pr-kind-'+kind}>
  {url&&kind==='photo'&&<img className="pr-photo" src={url} alt={name} loading="lazy"/>}
  {url&&kind==='voice'&&<audio className="pr-audio" src={url} controls preload="metadata"/>}
  {url&&kind==='video'&&<video className="pr-video" src={url} controls preload="metadata" playsInline/>}
  <div className="pr-file-row"><span className="pr-file-icon"><AttachmentIcon kind={kind}/></span><div className="pr-file-info"><strong title={name}>{name}</strong><small>{bytesLabel(message.attachment_bytes||0)}{message.attachment_duration_seconds?' · '+timeLabel(message.attachment_duration_seconds):''}</small></div>
   {!url&&kind!=='file'&&<button type="button" className="pr-icon-btn" title={openLabel} aria-label={openLabel} disabled={loading} onClick={()=>void open(false)}>{loading?<Loader2 size={17} className="animate-spin"/>:kind==='photo'?<Maximize2 size={17}/>:<Play size={17}/>}</button>}
   <button type="button" className="pr-icon-btn" title={labels[10]} aria-label={labels[10]} disabled={loading} onClick={()=>void open(true)}>{loading&&kind==='file'?<Loader2 size={17} className="animate-spin"/>:<ArrowDownToLine size={17}/>}</button>
  </div>
  {error&&<small role="alert" className="pr-media-error">{labels[15]}</small>}
 </div>;
}
function PendingPreview({item,labels,onRemove,disabled}:{item:Pending;labels:typeof mediaWords[keyof typeof mediaWords];onRemove:()=>void;disabled:boolean}){
 const [url,setUrl]=useState('');
 useEffect(()=>{if(item.kind==='file')return;const next=URL.createObjectURL(item.blob);setUrl(next);return()=>URL.revokeObjectURL(next);},[item.blob,item.kind]);
 return <div className="pr-pending">
  {item.kind==='photo'&&url?<img src={url} alt={item.name}/>:<span className="pr-file-icon"><AttachmentIcon kind={item.kind}/></span>}
  <div className="pr-file-info"><strong>{item.name}</strong><small>{bytesLabel(item.blob.size)}{item.duration?' · '+timeLabel(item.duration):''}</small>{item.kind==='voice'&&url&&<audio controls preload="metadata" src={url}/>}</div>
  <button type="button" className="pr-icon-btn" aria-label={labels[16]} title={labels[16]} disabled={disabled} onClick={onRemove}><X size={17}/></button>
 </div>;
}
export default function PrivateModeratorChat({client}:{client:SupabaseClient}){
 const {language}=useLocale(),copy=words[language]||words.en,t=mediaWords[language]||mediaWords.en,ct=clearWords[language]||clearWords.en,ui=getCommentUi(language);
 const reactionCopy=getCommentsLocalePack(language);
 const activeLabel=({en:'Room active',id:'Ruang aktif','zh-CN':'房间已启用',ja:'ルーム有効',ko:'활성 채팅방',ru:'Комната активна'} as const)[language]||'Room active';
 const [room,setRoom]=useState<Room|null>(null),[ready,setReady]=useState(false),[loading,setLoading]=useState(true),[messages,setMessages]=useState<Message[]>([]),[draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [pending,setPending]=useState<Pending|null>(null),[recording,setRecording]=useState<'idle'|'requesting'|'recording'>('idle'),[seconds,setSeconds]=useState(0),[emojiOpen,setEmojiOpen]=useState(false),[searchOpen,setSearchOpen]=useState(false),[search,setSearch]=useState('');
 const [realtime,setRealtime]=useState(false);
 const [clearConfirm,setClearConfirm]=useState(false),[clearing,setClearing]=useState(false),[historyNotice,setHistoryNotice]=useState(''),[purgePending,setPurgePending]=useState(0);
 const [limit,setLimit]=useState(100),limitRef=useRef(100);
 const [fullScreen,setFullScreen]=useState<HTMLElement|undefined>(document.fullscreenElement instanceof HTMLElement?document.fullscreenElement:undefined);
 const authUserRef=useRef<string|null>(null),alive=useRef(true);
 const sequence=useRef(0),roomRef=useRef<Room|null>(null),sendLock=useRef(false),feedRef=useRef<HTMLDivElement|null>(null),roomElement=useRef<HTMLElement|null>(null),textRef=useRef<HTMLTextAreaElement|null>(null);
 useTypewriterPlaceholder(textRef,copy.placeholder,Boolean(ready&&room&&!loading&&!draft&&!busy&&recording==='idle'));
 const photoRef=useRef<HTMLInputElement|null>(null),fileRef=useRef<HTMLInputElement|null>(null);
 const streamRef=useRef<MediaStream|null>(null),recorderRef=useRef<MediaRecorder|null>(null),recordEpoch=useRef(0),recordTimer=useRef<number|null>(null),recordStart=useRef(0),keepRecording=useRef(false);
 const releaseMic=useCallback(()=>{streamRef.current?.getTracks().forEach(track=>track.stop());streamRef.current=null;if(recordTimer.current!==null)window.clearInterval(recordTimer.current);recordTimer.current=null;},[]);
 const cancelVoice=useCallback(()=>{recordEpoch.current++;keepRecording.current=false;const recorder=recorderRef.current;recorderRef.current=null;if(recorder&&recorder.state!=='inactive'){try{recorder.stop();}catch{}}releaseMic();setRecording('idle');setSeconds(0);},[releaseMic]);
 const clear=useCallback(()=>{roomRef.current=null;setRoom(null);setMessages([]);setDraft('');setPending(null);setEmojiOpen(false);setSearch('');setSearchOpen(false);setReady(false);setRealtime(false);setClearConfirm(false);setHistoryNotice('');setPurgePending(0);cancelVoice();limitRef.current=100;setLimit(100);},[cancelVoice]);
 const refresh=useCallback(async()=>{
  const task=++sequence.current;
  try{
   const state=await client.rpc('private_moderator_chat_state');
   if(!alive.current||task!==sequence.current)return;
   if(state.error||state.data?.ready!==true||!isRole(state.data?.role)||typeof state.data?.room_id!=='string'){clear();setError(state.error?copy.failed:'');return;}
   const current:Room={room_id:state.data.room_id,role:state.data.role,moderatorName:typeof state.data.moderator_name==='string'?state.data.moderator_name:copy.moderator,moderatorAvatar:sanitizeAvatarUrl(state.data.moderator_avatar)};
   const changed=roomRef.current?.room_id!==current.room_id||roomRef.current?.role!==current.role;
   if(changed){setMessages([]);setDraft('');setPending(null);cancelVoice();setSearch('');setClearConfirm(false);setHistoryNotice('');setPurgePending(0);limitRef.current=100;setLimit(100);}
   roomRef.current=current;setRoom(old=>old&&old.room_id===current.room_id&&old.role===current.role&&old.moderatorName===current.moderatorName&&old.moderatorAvatar===current.moderatorAvatar?old:current);
   const result=await client.from('private_moderator_chat_messages').select(columns).eq('room_id',current.room_id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(limitRef.current);
   if(!alive.current||task!==sequence.current)return;
   if(result.error){clear();setError(copy.denied);return;}
   setMessages((result.data||[]).filter(x=>x.room_id===current.room_id&&isRole(x.sender_role)).reverse() as Message[]);
   setReady(true);
   if(changed&&current.role==='owner'){try{const cleanup=await client.rpc('private_room_pending_media_purge',{p_room_id:current.room_id});if(!cleanup.error&&alive.current&&task===sequence.current)setPurgePending(Number(cleanup.data?.pending_count||0));}catch{}}
  }catch{if(alive.current&&task===sequence.current){clear();setError(copy.failed);}}
  finally{if(alive.current&&task===sequence.current)setLoading(false);}
 },[client,clear,cancelVoice,copy.failed,copy.denied,copy.moderator]);
 useEffect(()=>{alive.current=true;void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==='visible')void refresh();},10000);
  const onFocus=()=>{if(document.visibilityState==='visible')void refresh();};
  const fs=()=>setFullScreen(document.fullscreenElement instanceof HTMLElement?document.fullscreenElement:undefined);
  document.addEventListener('fullscreenchange',fs);document.addEventListener('visibilitychange',onFocus);
  const {data:authListener}=client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){authUserRef.current=null;sequence.current++;clear();setLoading(false);}else if(event==='SIGNED_IN'||event==='INITIAL_SESSION'){const uid=session?.user.id||null;if(uid!==authUserRef.current){authUserRef.current=uid;sequence.current++;clear();setLoading(true);}if(uid)window.setTimeout(()=>void refresh(),0);}else if(event==='TOKEN_REFRESHED')window.setTimeout(()=>void refresh(),0);});
  return()=>{alive.current=false;sequence.current++;recordEpoch.current++;keepRecording.current=false;const rec=recorderRef.current;recorderRef.current=null;if(rec&&rec.state!=='inactive'){try{rec.stop();}catch{}}releaseMic();window.clearInterval(timer);document.removeEventListener('visibilitychange',onFocus);document.removeEventListener('fullscreenchange',fs);authListener.subscription.unsubscribe();};
 },[client,clear,refresh,releaseMic]);
 useEffect(()=>{if(!room||!ready)return;const currentId=room.room_id;const channel=client.channel('private-moderator-room-'+currentId).on('postgres_changes',{event:'INSERT',schema:'public',table:'private_moderator_chat_messages',filter:'room_id=eq.'+currentId},payload=>{
   if(!alive.current||roomRef.current?.room_id!==currentId)return;
   const row=payload.new as Message;if(row?.id&&row.room_id===currentId&&isRole(row.sender_role)&&typeof row.body==='string'){setMessages(prev=>prev.some(x=>x.id===row.id)?prev:[...prev,row].sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id)).slice(-limitRef.current));}
   if(document.visibilityState==='visible')void refresh();
 }).on('postgres_changes',{event:'INSERT',schema:'public',table:'private_moderator_chat_room_events',filter:'room_id=eq.'+currentId},()=>{
   if(!alive.current||roomRef.current?.room_id!==currentId)return;setMessages([]);void refresh();
 }).subscribe(status=>{if(alive.current&&roomRef.current?.room_id===currentId)setRealtime(status==='SUBSCRIBED');});
 return()=>{void client.removeChannel(channel);};},[client,room?.room_id,room?.role,ready,refresh]);
 useEffect(()=>{if(historyNotice!==ct.done||purgePending>0||clearing)return;const timer=window.setTimeout(()=>setHistoryNotice(''),4000);return()=>window.clearTimeout(timer);},[historyNotice,ct.done,purgePending,clearing]);
 const lastMessage=messages[messages.length-1]?.id;
 useEffect(()=>{const feed=feedRef.current;if(feed)feed.scrollTop=feed.scrollHeight;},[lastMessage]);
 useEffect(()=>{const input=textRef.current;if(input){input.style.height='auto';input.style.height=Math.min(100,input.scrollHeight)+'px';}},[draft]);
 const loadEarlier=()=>{const feed=feedRef.current,oldHeight=feed?.scrollHeight||0;limitRef.current=Math.min(500,limitRef.current+100);setLimit(limitRef.current);void refresh().then(()=>window.requestAnimationFrame(()=>{if(feed)feed.scrollTop=Math.max(0,feed.scrollHeight-oldHeight);}));};
 const visibleMessages=useMemo(()=>{const term=search.trim().toLowerCase();return term?messages.filter(m=>[m.body,m.attachment_name||'',m.sender_role].join(' ').toLowerCase().includes(term)):messages;},[messages,search]);
 const chooseFile=(file:File|undefined)=>{if(!file||busy||recording!=='idle'||!roomRef.current)return;try{const candidate=toPending(file,file.name);if(!candidate){setError(t[8]);return;}setPending(candidate);setError('');}catch{setError(t[8]);}};
 const stopVoice=()=>{const r=recorderRef.current;if(r&&r.state!=='inactive'){keepRecording.current=true;try{r.stop();}catch{cancelVoice();setError(t[8]);}}};
 const startVoice=async()=>{const current=roomRef.current;if(!current||!ready||busy||pending||recording!=='idle')return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setError(t[7]);return;}
  const epoch=++recordEpoch.current;setRecording('requesting');setError('');setSeconds(0);keepRecording.current=false;
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
   if(!alive.current||epoch!==recordEpoch.current||roomRef.current?.room_id!==current.room_id){stream.getTracks().forEach(x=>x.stop());return;}
   streamRef.current=stream;
   const supported=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(v=>MediaRecorder.isTypeSupported(v));
   const recorder=new MediaRecorder(stream,supported?{mimeType:supported,audioBitsPerSecond:64000}:{audioBitsPerSecond:64000});recorderRef.current=recorder;const parts:Blob[]=[];let total=0;
   recorder.ondataavailable=e=>{if(e.data.size){parts.push(e.data);total+=e.data.size;if(total>=LIMIT&&recorder.state==='recording'){keepRecording.current=true;recorder.stop();}}};
   recorder.onerror=()=>{if(alive.current&&epoch===recordEpoch.current){cancelVoice();setError(t[7]);}};
   recorder.onstop=()=>{const duration=Math.max(1,Math.min(MAX_VOICE_SECONDS,Math.round((Date.now()-recordStart.current)/1000)));const mime=normalMime(recorder.mimeType||parts[0]?.type||'');const shouldKeep=keepRecording.current&&alive.current&&epoch===recordEpoch.current&&roomRef.current?.room_id===current.room_id;stream.getTracks().forEach(track=>track.stop());if(!alive.current||epoch!==recordEpoch.current)return;recorderRef.current=null;releaseMic();setRecording('idle');setSeconds(0);if(!shouldKeep)return;const ext=kinds[mime]?.ext||'webm';const candidate=toPending(new Blob(parts,{type:mime}),'Voice-note.'+ext,duration);if(candidate&&candidate.kind==='voice'){setPending(candidate);setError('');}else setError(t[8]);};
   recordStart.current=Date.now();recorder.start(1000);setRecording('recording');recordTimer.current=window.setInterval(()=>{const elapsed=Math.min(MAX_VOICE_SECONDS,Math.floor((Date.now()-recordStart.current)/1000));setSeconds(elapsed);if(elapsed>=MAX_VOICE_SECONDS&&recorder.state==='recording'){keepRecording.current=true;recorder.stop();}},250);
  }catch{if(alive.current&&epoch===recordEpoch.current){cancelVoice();setError(t[7]);}}
 };
 const addEmoji=(emoji:string)=>{const el=textRef.current;const result=insertEmojiAtCursor(draft,emoji,el?.selectionStart??draft.length,el?.selectionEnd??draft.length,2000);setEmojiOpen(false);if(result.truncated){setError(reactionCopy.errorMessageTooLong);return;}setDraft(result.value);window.requestAnimationFrame(()=>{const input=textRef.current;if(input){input.focus();input.setSelectionRange(result.caretPos,result.caretPos);}});};
 const purgeClearedMedia=async(current:Room)=>{
  let remaining=0;
  for(let i=0;i<20;i++){
   if(!alive.current||roomRef.current?.room_id!==current.room_id||roomRef.current?.role!=='owner')return false;
   const next=await client.rpc('private_room_pending_media_purge',{p_room_id:current.room_id});
   if(next.error)throw Error();
   remaining=Number(next.data?.pending_count||0);
   setPurgePending(remaining);
   if(!remaining)return true;
   const paths=Array.isArray(next.data?.paths)?next.data.paths.filter((p:unknown):p is string=>typeof p==='string'):[];if(!paths.length)return false;
   const deleted=await client.storage.from(BUCKET).remove(paths);
   if(deleted.error)return false;
   // The next queue read independently verifies which blob records were removed.
  }
  return false;
 };
 const clearHistory=async(retryOnly=false)=>{
  const current=roomRef.current;
  if(!current||current.role!=='owner'||!ready||sendLock.current||recording!=='idle'||(!retryOnly&&!clearConfirm))return;
  sendLock.current=true;setClearing(true);setBusy(true);setError('');setHistoryNotice('');
  let cleared=retryOnly;
  try{
   if(!retryOnly){
    const result=await client.rpc('private_room_clear_history',{p_room_id:current.room_id,p_confirm:true});
    if(result.error||result.data?.ok!==true)throw Error();
    cleared=true;
    if(!alive.current||roomRef.current?.room_id!==current.room_id)return;
    setClearConfirm(false);setMessages([]);setSearch('');setSearchOpen(false);
   }
   setHistoryNotice(ct.cleanup);
   const complete=await purgeClearedMedia(current);
   if(alive.current&&roomRef.current?.room_id===current.room_id){setHistoryNotice(complete?ct.done:ct.pending);await refresh();}
  }catch{if(alive.current){if(cleared){setHistoryNotice(ct.pending);setPurgePending(v=>Math.max(v,1));}else setError(ct.failed);}}
  finally{sendLock.current=false;if(alive.current){setClearing(false);setBusy(false);}}
 };
 const send=async(e:FormEvent)=>{e.preventDefault();const body=draft.trim(),current=roomRef.current,item=pending;if(!current||!ready||sendLock.current||recording!=='idle'||(!body&&!item)||body.length>2000)return;
  sendLock.current=true;setBusy(true);setError('');setEmojiOpen(false);
  try{
   const check=await client.rpc('private_moderator_chat_state');
   if(!alive.current||roomRef.current?.room_id!==current.room_id)return;
   if(check.error||check.data?.ready!==true||check.data.room_id!==current.room_id||check.data.role!==current.role){clear();setError(copy.denied);return;}
   if(item){
    const auth=await client.auth.getUser();const uid=auth.data.user?.id;
    if(auth.error||!uid||!alive.current||roomRef.current?.room_id!==current.room_id){setError(copy.denied);return;}
    const path=current.room_id+'/'+uid+'/'+item.id+'.'+item.ext;
    if(!item.uploaded){const uploaded=await client.storage.from(BUCKET).upload(path,item.blob,{contentType:item.mime,cacheControl:'0',upsert:false});
     if(!alive.current||roomRef.current?.room_id!==current.room_id)return;
     if(uploaded.error&&!/already exists|duplicate|409/i.test(String(uploaded.error.message)))throw Error('upload_failed');
     setPending(prev=>prev?.id===item.id?{...prev,uploaded:true}:prev);
    }
    const result=await client.rpc('private_moderator_chat_send_media',{p_room_id:current.room_id,p_message_id:item.id,p_path:path,p_name:item.name,p_mime:item.mime,p_bytes:item.blob.size,p_kind:item.kind,p_caption:body||null,p_duration_seconds:item.duration??null});
    if(result.error||result.data?.ok!==true){if(result.error?.code==='42501'){const status=await client.rpc('private_moderator_chat_state');if(status.data?.ready!==true||status.data?.room_id!==current.room_id){clear();setError(copy.denied);return;}}throw Error('send_media_failed');}
   }else{const result=await client.rpc('private_moderator_chat_send',{p_room_id:current.room_id,p_body:body});if(result.error){if(result.error.code==='42501'){clear();setError(copy.denied);return;}throw Error();}}
   if(alive.current&&roomRef.current?.room_id===current.room_id){setDraft('');setPending(null);setSearch('');await refresh();}
  }catch{if(alive.current)setError(item?t[9]:copy.failed);}finally{sendLock.current=false;if(alive.current)setBusy(false);}
 };
 const peerName=room?.role==='owner'?room.moderatorName:ADMIN_DISPLAY_NAME,peerAvatar=room?.role==='owner'?room.moderatorAvatar:ADMIN_AVATAR_URL;
 const participant=(role:Role)=>role==='owner'?{name:ADMIN_DISPLAY_NAME,avatar:ADMIN_AVATAR_URL}:{name:room?.moderatorName||copy.moderator,avatar:room?.moderatorAvatar||null};
 const formatDate=(date:string)=>new Date(date).toDateString()===new Date().toDateString()?t[20]:new Date(date).toLocaleDateString(language,{dateStyle:'medium'});
 return <section ref={roomElement} className="private-studio-room pr-multimedia" aria-label={copy.title}>
  <header className="private-room-header pr-header">{ready&&room?<PeerAvatar name={peerName||copy.title} url={peerAvatar||null} role={room.role==='owner'?'moderator':'owner'}/>:<span className="private-room-lock"><LockKeyhole size={18}/></span>}<div className="pr-peer"><strong>{ready&&room?<><span className={room.role==='owner'?'ea-moderator-name':'ea-admin-shimmer-text'}>{peerName}</span><BadgeCheck className="pr-verified" size={16} fill={room.role==='owner'?'#dc2626':'#168af4'} stroke="#fff" strokeWidth={2}/></>:copy.title}</strong><small><LockKeyhole size={11}/>{copy.desc}</small></div><div className="pr-header-actions">{ready&&room&&<span className="private-room-active" role="status"><span aria-hidden="true"/>{realtime?ui.t('live'):ui.t('syncing')}</span>}<button type="button" className="pr-icon-btn" title={t[17]} aria-label={t[17]} aria-expanded={searchOpen} onClick={()=>{setSearchOpen(v=>!v);setSearch('');}} disabled={!ready}><Search size={17}/></button><button type="button" className="pr-icon-btn" title={copy.refresh} aria-label={copy.refresh} disabled={clearing} onClick={()=>void refresh()}><RefreshCw size={16}/></button>{ready&&room?.role==='owner'&&<button type="button" className="pr-clear-trigger" title={ct.clear} aria-label={ct.clear} aria-expanded={clearConfirm} disabled={busy||recording!=='idle'} onClick={()=>{setClearConfirm(v=>!v);setEmojiOpen(false);setError('');}}><Trash2 size={16}/><span className="sr-only">{ct.clear}</span></button>}</div></header>
  {loading?<div className="private-room-empty" role="status"><Loader2 size={25} className="animate-spin"/>{copy.loading}</div>:!ready||!room?<div className="private-room-empty"><LockKeyhole size={30}/><p>{error||copy.inactive}</p></div>:<>
   {clearConfirm&&room.role==='owner'&&<div className="pr-clear-confirm" role="group" aria-label={ct.confirm}><span className="pr-clear-warning"><AlertCircle size={20}/></span><div><strong>{ct.confirm}</strong><p>{ct.warning}</p><div className="pr-clear-buttons"><button type="button" className="pr-history" disabled={busy} onClick={()=>setClearConfirm(false)}>{ct.cancel}</button><button type="button" className="pr-danger-button" disabled={busy} onClick={()=>void clearHistory(false)}>{ct.confirmButton}</button></div></div></div>}
   {room.role==='owner'&&(historyNotice||purgePending>0)&&<div className="pr-history-notice" role="status"><span>{historyNotice||ct.pending}</span>{purgePending>0&&!clearing&&<button type="button" className="pr-history" onClick={()=>void clearHistory(true)} disabled={busy}>{ct.retry}</button>}</div>}
   {searchOpen&&<div className="pr-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t[17]} aria-label={t[17]}/><button type="button" className="pr-icon-btn" aria-label={ui.t('closeSearch')} onClick={()=>{setSearchOpen(false);setSearch('');}}><X size={16}/></button></div>}
   <div ref={feedRef} className="private-room-feed pr-feed" role="log" aria-live="polite">
    {messages.length>=limit&&limit<500&&!search&&<button type="button" className="pr-history" onClick={loadEarlier}><ChevronUp size={14}/>{t[19]}</button>}
    {visibleMessages.length===0?<div className="private-room-empty"><MessageCircle size={30}/><p>{search?t[18]:copy.empty}</p><small>{!search?t[23]:''}</small></div>:visibleMessages.map((m,i)=>{
      const who=participant(m.sender_role);const own=m.sender_role===room.role;const day=i===0||new Date(visibleMessages[i-1].created_at).toDateString()!==new Date(m.created_at).toDateString();
      return <div className="pr-message-wrap" key={m.id}>{day&&<div className="pr-date"><span>{formatDate(m.created_at)}</span></div>}
      <article className={'private-room-message pr-message '+(own?'is-mine':'')+' role-'+m.sender_role}><PeerAvatar name={who.name} url={who.avatar} role={m.sender_role}/><div className="pr-message-content"><div className="private-room-author"><strong className={m.sender_role==='moderator'?'ea-moderator-name':'ea-admin-shimmer-text'}>{who.name}</strong><BadgeCheck size={15} fill={m.sender_role==='owner'?'#168af4':'#dc2626'} stroke="#fff" strokeWidth={2}/><time>{new Date(m.created_at).toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit'})}</time></div><div className="pr-bubble">{m.attachment_path&&<RoomAttachment client={client} message={m} labels={t}/>} {(!m.attachment_path||m.attachment_has_caption)&&<p>{m.body}</p>}</div></div></article></div>;
    })}
   </div>
   {error&&<p className="private-room-error pr-error" role="alert">{error}</p>}
   <form className="private-room-compose pr-composer" onSubmit={send}>
    <input type="file" className="pr-hidden-input" ref={photoRef} accept="image/jpeg,image/png,image/webp,image/gif" aria-label={t[1]} onChange={e=>{chooseFile(e.target.files?.[0]);e.target.value='';}}/>
    <input type="file" className="pr-hidden-input" ref={fileRef} aria-label={t[0]} onChange={e=>{chooseFile(e.target.files?.[0]);e.target.value='';}}/>
    {pending&&<PendingPreview item={pending} labels={t} onRemove={()=>setPending(null)} disabled={busy}/>}
    {recording!=='idle'?<div className="pr-recording-bar"><span className="pr-record-dot"/><strong>{recording==='requesting'?t[22]:t[6]+' '+timeLabel(seconds)}</strong><div className="pr-wave" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{animationDelay:(i%5)*.09+'s'}}/>)}</div><button type="button" className="pr-icon-btn" aria-label={t[5]} title={t[5]} onClick={cancelVoice}><X size={19}/></button><button type="button" className="pr-record-stop" disabled={recording!=='recording'} title={t[4]} aria-label={t[4]} onClick={stopVoice}><Square size={17} fill="currentColor"/></button></div>:<div className="pr-composer-row">
     <div className="pr-attachment-tools"><button type="button" className="pr-icon-btn pr-attach" title={t[0]} aria-label={t[0]} disabled={busy||!!pending} onClick={()=>fileRef.current?.click()}><Paperclip size={19}/></button>
     <button type="button" className="pr-icon-btn pr-attach" title={t[1]} aria-label={t[1]} disabled={busy||!!pending} onClick={()=>photoRef.current?.click()}><ImagePlus size={19}/></button></div>
     <div className="pr-input-wrap"><textarea ref={textRef} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={copy.placeholder} aria-label={copy.placeholder} maxLength={2000} rows={1} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();void send(e);}}} disabled={busy}/>
      <Popover.Root open={emojiOpen} onOpenChange={setEmojiOpen}><Popover.Trigger asChild><button type="button" className="pr-icon-btn" title={t[3]} aria-label={t[3]} disabled={busy}><Smile size={19}/></button></Popover.Trigger><Popover.Portal container={fullScreen}><Popover.Content className="pc-emoji-popover pr-emoji-popover" side="top" align="end" sideOffset={10} collisionBoundary={roomElement.current??undefined} collisionPadding={12} avoidCollisions sticky="always"><Suspense fallback={<Loader2 size={18} className="animate-spin"/>}><EmojiPicker onSelectEmoji={addEmoji} searchPlaceholder={reactionCopy.emojiSearchPlaceholder} height={320} themeOverride={document.documentElement.dataset.theme==='dark'?'dark':'light'}/></Suspense></Popover.Content></Popover.Portal></Popover.Root>
     </div>
     <button type="button" className="pr-icon-btn pr-mic" title={t[24]} aria-label={t[24]} disabled={busy||!!pending} onClick={()=>void startVoice()}><Mic size={19}/></button>
     <button type="submit" className="private-room-send pr-send" title={copy.send} aria-label={copy.send} disabled={busy||(!draft.trim()&&!pending)}>{busy?<Loader2 size={18} className="animate-spin"/>:<ArrowUp size={19}/>}</button>
    </div>}
   </form>
  </>}
 </section>;
}
