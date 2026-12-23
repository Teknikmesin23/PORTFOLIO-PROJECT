import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, Loader2, RefreshCw, ShieldCheck, UserPlus, UserRoundX, Users } from 'lucide-react';
import { getSupabaseClient } from '@/src/utils/supabaseComments';
import { useLocale } from '@/src/context/PreferencesContext';

type Moderator = { user_id: string; email: string; display_name: string };
type Busy = 'list' | 'grant' | 'revoke' | null;
type Confirmation =
  | { type: 'grant'; email: string; displayName: string }
  | { type: 'revoke'; moderator: Moderator };
const button = 'liquid-glass-pill-btn inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold disabled:opacity-45';
const input = 'min-w-0 w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-muted)]/35 px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-60';

function parseModerators(value: unknown): Moderator[] {
  if (!Array.isArray(value)) throw new Error('Invalid moderator list');
  return value.map((row: unknown) => {
    if (!row || typeof row !== 'object') throw new Error('Invalid moderator');
    const r = row as Record<string, unknown>;
    if (typeof r.user_id !== 'string' || typeof r.email !== 'string' || typeof r.display_name !== 'string') {
      throw new Error('Invalid moderator');
    }
    return { user_id: r.user_id, email: r.email, display_name: r.display_name };
  });
}

interface Copy {
  title:string;desc:string;login:string;grant:string;email:string;name:string;refresh:string;empty:string;revoke:string;
  cancel:string;confirm:string;confirmGrant:string;confirmRevoke:string;success:string;revoked:string;loadError:string;
  actionError:string;invalid:string;loading:string;role:string;security:string;
}
const copy:Record<string,Copy> = {
 en:{title:'Comment moderators',desc:'Grant an existing, email-verified account limited access to reply to public comments. This does not grant owner access or send an invitation.',login:'Moderator sign-in',grant:'Grant reply access',email:'Account email',name:'Public display name',refresh:'Refresh',empty:'No comment moderators are assigned.',revoke:'Revoke',cancel:'Cancel',confirm:'Confirm',confirmGrant:'Allow this verified account to post public replies as a moderator?',confirmRevoke:'Remove this moderator’s access? Existing public replies will remain.',success:'Moderator access saved.',revoked:'Moderator access revoked.',loadError:'Unable to load moderators. Verify your owner session and try again.',actionError:'Unable to update moderator access. Verify that the account exists, its email is verified, and your owner session is active.',invalid:'Enter a valid email address and a display name (2–80 characters).',loading:'Loading moderators…',role:'PUBLIC REPLY ACCESS ONLY',security:'Only the owner can manage these accounts. Email addresses are private to this owner panel.'},
 id:{title:'Moderator komentar',desc:'Berikan akses terbatas kepada akun yang sudah terdaftar dan emailnya terverifikasi untuk membalas komentar publik. Ini bukan akses pemilik dan tidak mengirim undangan.',login:'Masuk moderator',grant:'Berikan akses balas',email:'Email akun',name:'Nama tampil publik',refresh:'Muat ulang',empty:'Belum ada moderator komentar.',revoke:'Cabut akses',cancel:'Batal',confirm:'Konfirmasi',confirmGrant:'Izinkan akun terverifikasi ini membalas komentar publik sebagai moderator?',confirmRevoke:'Cabut akses moderator ini? Balasan publik yang sudah dibuat tetap ada.',success:'Akses moderator tersimpan.',revoked:'Akses moderator dicabut.',loadError:'Gagal memuat moderator. Periksa sesi pemilik dan coba kembali.',actionError:'Gagal memperbarui akses. Pastikan akun sudah terdaftar, email terverifikasi, dan sesi pemilik aktif.',invalid:'Masukkan email valid dan nama tampil (2–80 karakter).',loading:'Memuat moderator…',role:'HANYA AKSES BALAS PUBLIK',security:'Hanya pemilik yang dapat mengelola akun ini. Alamat email hanya terlihat di panel pemilik.'},
 'zh-CN':{title:'评论版主',desc:'仅向已注册且电子邮件已验证的账户授予回复公开评论的权限。不会授予所有者权限或发送邀请。',login:'版主登录',grant:'授予回复权限',email:'账户邮箱',name:'公开显示名称',refresh:'刷新',empty:'尚未分配评论版主。',revoke:'撤销',cancel:'取消',confirm:'确认',confirmGrant:'允许此已验证账户以版主身份回复公开评论？',confirmRevoke:'撤销此版主的权限？现有公开回复将保留。',success:'版主权限已保存。',revoked:'版主权限已撤销。',loadError:'无法加载版主。请检查所有者会话后重试。',actionError:'无法更新权限。请确认账户存在、邮箱已验证且所有者会话有效。',invalid:'请输入有效邮箱及2–80字符的显示名称。',loading:'正在加载版主…',role:'仅限公开回复权限',security:'仅所有者可以管理这些账户。邮箱仅在所有者面板可见。'},
 ja:{title:'コメントモデレーター',desc:'メール認証済みの既存アカウントに公開コメントの返信権限のみ付与します。所有者権限の付与や招待の送信は行いません。',login:'モデレーターログイン',grant:'返信権限を付与',email:'アカウントメール',name:'公開表示名',refresh:'更新',empty:'モデレーターはまだ登録されていません。',revoke:'権限を取り消す',cancel:'キャンセル',confirm:'確認',confirmGrant:'この認証済みアカウントに公開コメントへの返信を許可しますか？',confirmRevoke:'権限を取り消しますか？既存の返信は残ります。',success:'モデレーター権限を保存しました。',revoked:'モデレーター権限を取り消しました。',loadError:'読み込みに失敗しました。所有者セッションを確認してください。',actionError:'権限の更新に失敗しました。アカウントの登録、メール認証、所有者セッションを確認してください。',invalid:'有効なメールアドレスと2〜80文字の表示名を入力してください。',loading:'読み込み中…',role:'公開返信のみ',security:'管理できるのは所有者のみです。メールアドレスは所有者パネルでのみ表示されます。'},
 ko:{title:'댓글 관리자',desc:'등록되어 있고 이메일 인증을 마친 계정에 공개 댓글 답글 권한만 부여합니다. 소유자 권한이나 초대는 제공하지 않습니다.',login:'관리자 로그인',grant:'답글 권한 부여',email:'계정 이메일',name:'공개 표시 이름',refresh:'새로고침',empty:'등록된 댓글 관리자가 없습니다.',revoke:'권한 취소',cancel:'취소',confirm:'확인',confirmGrant:'이 인증 계정이 관리자로서 공개 댓글에 답글을 달도록 허용할까요?',confirmRevoke:'권한을 취소할까요? 기존 공개 답글은 유지됩니다.',success:'관리자 권한을 저장했습니다.',revoked:'관리자 권한을 취소했습니다.',loadError:'관리자를 불러올 수 없습니다. 소유자 세션을 확인하세요.',actionError:'권한을 변경할 수 없습니다. 계정 등록, 이메일 인증, 소유자 세션을 확인하세요.',invalid:'올바른 이메일과 2–80자의 표시 이름을 입력하세요.',loading:'불러오는 중…',role:'공개 답글 권한만',security:'소유자만 계정을 관리할 수 있습니다. 이메일은 소유자 패널에서만 볼 수 있습니다.'},
 ru:{title:'Модераторы комментариев',desc:'Предоставьте существующему аккаунту с подтверждённой почтой только право отвечать на публичные комментарии. Права владельца и приглашения не предоставляются.',login:'Вход модератора',grant:'Разрешить ответы',email:'Почта аккаунта',name:'Публичное имя',refresh:'Обновить',empty:'Модераторы ещё не назначены.',revoke:'Отозвать',cancel:'Отмена',confirm:'Подтвердить',confirmGrant:'Разрешить этому подтверждённому аккаунту отвечать на публичные комментарии?',confirmRevoke:'Отозвать доступ? Уже опубликованные ответы сохранятся.',success:'Доступ модератора сохранён.',revoked:'Доступ модератора отозван.',loadError:'Не удалось загрузить модераторов. Проверьте сессию владельца.',actionError:'Не удалось обновить доступ. Проверьте наличие аккаунта, подтверждение почты и сессию владельца.',invalid:'Введите действительный адрес и имя длиной 2–80 символов.',loading:'Загрузка модераторов…',role:'ТОЛЬКО ПУБЛИЧНЫЕ ОТВЕТЫ',security:'Управление доступно только владельцу. Адреса почты видны только в панели владельца.'}
};

export default function ModeratorManager() {
  const { language } = useLocale();
  const technicalLabel=({en:'Generated technical account',id:'Akun teknis otomatis','zh-CN':'自动生成的技术账户',ja:'自動生成された技術アカウント',ko:'자동 생성된 기술 계정',ru:'Автоматическая техническая учётная запись'} as const)[language]||'Generated technical account';
  const visibleEmail=(email:string)=>email.endsWith('@example.invalid')?technicalLabel:email;
  const t = copy[language] ?? copy.en;
  const [open, setOpen] = useState(false);
  const [moderators,setModerators] = useState<Moderator[]>([]);
  const [email,setEmail] = useState('');
  const [displayName,setDisplayName] = useState('');
  const [busy,setBusy] = useState<Busy>(null);
  const [loaded,setLoaded] = useState(false);
  const [pending,setPending] = useState<Confirmation|null>(null);
  const [error,setError] = useState<'load'|'action'|'invalid'|null>(null);
  const [notice,setNotice] = useState<'granted'|'revoked'|null>(null);
  const lock = useRef(false);
  const requestId = useRef(0);

  const loadList = useCallback(async () => {
    if (lock.current) return;
    lock.current=true;
    const id=++requestId.current;
    setBusy('list');setError(null);
    try {
      const client=getSupabaseClient();
      if (!client) throw new Error('Missing client');
      const {data,error:rpcError}=await client.rpc('owner_list_comment_moderators');
      if(rpcError)throw rpcError;
      const list=parseModerators(data);
      if(id===requestId.current){setModerators(list);setLoaded(true);}
    } catch {
      if(id===requestId.current){setError('load');setModerators([]);setLoaded(false);}
    } finally {
      if(id===requestId.current){lock.current=false;setBusy(null);}
    }
  },[]);

  useEffect(()=>{if(open&&!loaded)void loadList();},[open,loaded,loadList]);
  useEffect(()=>()=>{requestId.current++;lock.current=false;},[]);

  function prepareGrant(){
    const e=email.trim().toLowerCase(),d=displayName.trim();
    setError(null);setNotice(null);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||e.length>254||d.length<2||d.length>80){setError('invalid');return;}
    setPending({type:'grant',email:e,displayName:d});
  }
  async function confirm(){
    if(!pending||lock.current)return;
    const action=pending,id=++requestId.current;
    lock.current=true;setBusy(action.type);setError(null);setNotice(null);
    try {
      const client=getSupabaseClient();
      if(!client)throw new Error('Missing client');
      const result = action.type==='grant'
        ? await client.rpc('owner_set_comment_moderator',{p_email:action.email,p_display_name:action.displayName})
        : await client.rpc('owner_revoke_comment_moderator',{p_user_id:action.moderator.user_id});
      if(result.error)throw result.error;
      if(id!==requestId.current)return;
      setPending(null);setNotice(action.type==='grant'?'granted':'revoked');
      if(action.type==='grant'){setEmail('');setDisplayName('');}
      try {
        const listResult=await client.rpc('owner_list_comment_moderators');
        if(listResult.error)throw listResult.error;
        if(id===requestId.current){setModerators(parseModerators(listResult.data));setLoaded(true);}
      } catch {
        if(id===requestId.current){setError('load');setModerators([]);setLoaded(false);}
      }
    } catch {
      if(id===requestId.current){setError('action');setPending(null);}
    } finally {
      if(id===requestId.current){setBusy(null);lock.current=false;}
    }
  }
  const toggle=()=>{
    if(open){setPending(null);setError(null);setNotice(null);}
    setOpen(!open);
  };
  return (
    <section className="liquid-glass-card my-3 overflow-hidden rounded-[18px] border border-[var(--border-line)]" data-testid="owner-moderator-manager" aria-label={t.title}>
      <button type="button" onClick={toggle} disabled={busy!==null} aria-expanded={open} aria-controls="moderator-manager-content"
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold disabled:opacity-60">
        <span className="inline-flex min-w-0 items-center gap-2"><Users size={16} className="shrink-0 text-[var(--accent)]"/>{t.title}</span>
        <ChevronDown size={16} aria-hidden="true" className={'shrink-0 transition-transform '+(open?'rotate-180':'')}/>
      </button>
      {open&&<div id="moderator-manager-content" className="max-h-[50dvh] space-y-3 overflow-y-auto border-t border-[var(--border-line)] px-3 pb-3 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[var(--accent-text)]"><ShieldCheck size={14} aria-hidden="true"/>{t.role}</span>
          <a className={button} href="/moderator" target="_blank" rel="noopener noreferrer">{t.login}<ExternalLink size={12} aria-hidden="true"/></a>
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.desc}</p>
        <div className="grid gap-2">
          <label className="text-xs font-semibold">{t.email}<input type="email" autoComplete="off" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} className={input+' mt-1'} disabled={Boolean(busy||pending)} /></label>
          <label className="text-xs font-semibold">{t.name}<input type="text" autoComplete="off" maxLength={80} value={displayName} onChange={e=>setDisplayName(e.target.value)} className={input+' mt-1'} disabled={Boolean(busy||pending)} /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={prepareGrant} disabled={Boolean(busy||pending)} className={button+' bg-[var(--accent-btn)] text-white'}><UserPlus size={14} aria-hidden="true"/>{t.grant}</button>
          <button type="button" onClick={()=>void loadList()} disabled={Boolean(busy||pending)} className={button}><RefreshCw size={13} aria-hidden="true"/>{t.refresh}</button>
        </div>
        {pending&&<div className="rounded-xl border border-orange-500/40 bg-orange-500/5 p-3" role="group" aria-label={pending.type==='grant'?t.confirmGrant:t.confirmRevoke}>
          <p className="text-sm font-semibold">{pending.type==='grant'?t.confirmGrant:t.confirmRevoke}</p>
          <p className="mt-1 break-all text-xs text-[var(--text-muted)]">{pending.type==='grant'?pending.displayName+' · '+pending.email:pending.moderator.display_name+' · '+visibleEmail(pending.moderator.email)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy!==null} onClick={()=>void confirm()} className={button+' bg-[var(--accent-btn)] text-white'}>{busy&&<Loader2 size={13} className="animate-spin" aria-hidden="true"/>}{t.confirm}</button>
            <button type="button" onClick={()=>setPending(null)} disabled={busy!==null} className={button}>{t.cancel}</button>
          </div>
        </div>}
        {error&&<p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-2.5 text-xs text-red-600 dark:text-red-400">{error==='load'?t.loadError:error==='invalid'?t.invalid:t.actionError}</p>}
        {notice&&<p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2.5 text-xs text-emerald-700 dark:text-emerald-400">{notice==='granted'?t.success:t.revoked}</p>}
        <div aria-busy={busy==='list'} className="divide-y divide-[var(--border-line)] rounded-xl border border-[var(--border-line)]">
          {busy==='list'?<p role="status" className="flex items-center gap-2 p-3 text-xs text-[var(--text-muted)]"><Loader2 size={14} className="animate-spin" aria-hidden="true"/>{t.loading}</p>:loaded&&moderators.length===0?<p className="p-3 text-xs text-[var(--text-muted)]">{t.empty}</p>:moderators.map(m=>(
            <div key={m.user_id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 p-3">
              <div className="min-w-0"><p className="ea-moderator-name break-words text-sm font-semibold">{m.display_name}</p><p className="break-all text-xs text-[var(--text-muted)]">{visibleEmail(m.email)}</p></div>
              <button type="button" disabled={Boolean(busy||pending)} onClick={()=>{setError(null);setNotice(null);setPending({type:'revoke',moderator:m});}} className={button+' text-red-600 dark:text-red-400'}><UserRoundX size={14} aria-hidden="true"/>{t.revoke}</button>
            </div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">{t.security}</p>
      </div>}
    </section>
  );
}
