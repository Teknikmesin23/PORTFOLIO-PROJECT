import { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Keyboard, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/src/context/PreferencesContext';
import { isEditableEventTarget } from '@/src/utils/adminTriggers';
import {
  defaultStudioShortcut, getStudioModifiers, isStudioModifierKey, matchesStudioModifiers,
  MODERATOR_SHORTCUT_PRESETS, normalizeStudioKey, readStudioShortcut, resetAllStudioShortcuts,
  resetStudioShortcut, sameStudioShortcut, saveStudioShortcut, studioShortcutsConflict,
  validateStudioShortcut, type StudioShortcutConfig, type StudioShortcutRole,
  type StudioShortcutWriteResult,
} from '@/src/utils/studioShortcuts';

type Copy = { title:string; description:string; owner:string; moderator:string; active:string; record:string; recording:string; finish:string; save:string; reset:string; resetAll:string; saved:string; resetBoth:string; invalid:string; conflict:string; storage:string; directOwner:string; directModerator:string; instructions:string; browser:string; notAuth:string; preset:string };
const labels:Record<string,Copy>={
 en:{title:'Studio keyboard shortcuts',description:'Customize the shortcuts for both sign-in pages.',owner:'Owner',moderator:'Moderator',active:'Current',record:'Record shortcut',recording:'Recording keys…',finish:'Finish recording',save:'Save',reset:'Reset',resetAll:'Reset both',saved:'Shortcut saved in this browser.',resetBoth:'Both shortcuts reset to prevent a conflict.',invalid:'Unsafe or unsupported shortcut. Use Shift + letters/digits (optionally ending with Tab, Enter, or Space after a letter/digit), or Ctrl + Alt + Shift + letters.',conflict:'Owner and moderator shortcuts must not match or share a sequence prefix.',storage:'Browser storage is unavailable. No shortcut was saved.',directOwner:'Open owner sign-in',directModerator:'Open moderator sign-in',instructions:'Hold Shift (or Ctrl + Alt + Shift), press one to three letters or digits in sequence, then release the modifiers within three seconds. With Shift, Tab, Enter, or Space may be the last key only after a letter or digit. Standalone Tab/Enter/Space, other navigation keys and other modifier masks are reserved for browser/OS safety. Ctrl + Alt + Shift accepts letters only.',browser:'Preferences are kept only in this browser.',notAuth:'Shortcuts are navigation only. Authentication is always required; the direct links remain available.',preset:'Presets'},
 id:{title:'Pintasan keyboard Studio',description:'Atur pintasan keyboard untuk kedua halaman masuk.',owner:'Pemilik',moderator:'Moderator',active:'Aktif',record:'Rekam pintasan',recording:'Merekam tombol…',finish:'Selesai merekam',save:'Simpan',reset:'Reset',resetAll:'Reset keduanya',saved:'Pintasan tersimpan di browser ini.',resetBoth:'Kedua pintasan direset agar tidak bentrok.',invalid:'Pintasan tidak aman/tidak didukung. Gunakan Shift + huruf/angka (Tab, Enter, atau Spasi hanya boleh menjadi tombol terakhir setelah huruf/angka), atau Ctrl + Alt + Shift + huruf.',conflict:'Pintasan pemilik dan moderator tidak boleh sama atau memiliki awalan urutan yang sama.',storage:'Penyimpanan browser tidak tersedia. Pintasan tidak tersimpan.',directOwner:'Buka login pemilik',directModerator:'Buka login moderator',instructions:'Tahan Shift (atau Ctrl + Alt + Shift), tekan satu hingga tiga huruf/angka berurutan, lalu lepaskan modifier dalam tiga detik. Dengan Shift, Tab, Enter, atau Spasi boleh menjadi tombol terakhir setelah huruf/angka saja. Tab/Enter/Spasi tunggal, tombol navigasi lain, dan modifier lain tetap diblokir demi keamanan browser/OS. Ctrl + Alt + Shift hanya mendukung huruf.',browser:'Pengaturan tersimpan hanya di browser ini.',notAuth:'Pintasan hanya membuka halaman. Autentikasi tetap wajib; tautan langsung selalu tersedia.',preset:'Pilihan bawaan'},
 'zh-CN':{title:'工作室键盘快捷键',description:'自定义两个登录页面的快捷键。',owner:'所有者',moderator:'版主',active:'当前',record:'录制快捷键',recording:'正在录制…',finish:'完成录制',save:'保存',reset:'重置',resetAll:'全部重置',saved:'快捷键已保存到当前浏览器。',resetBoth:'已重置两个快捷键以防冲突。',invalid:'不安全或不支持的快捷键。请使用 Shift + 字母/数字（之后可用 Tab、Enter 或空格作为最后一键），或 Ctrl + Alt + Shift + 字母。',conflict:'所有者与版主快捷键不能相同或共享序列前缀。',storage:'浏览器存储不可用，未保存。',directOwner:'打开所有者登录',directModerator:'打开版主登录',instructions:'按住 Shift（或 Ctrl + Alt + Shift），依次按一至三个字母或数字，并在三秒内松开修饰键。使用 Shift 时，Tab、Enter 或空格仅可在字母/数字之后作为最后一键，禁止单独使用它们及其他导航键和修饰键组合。Ctrl + Alt + Shift 仅支持字母。',browser:'设置仅保存在当前浏览器。',notAuth:'快捷键仅用于导航，仍需登录验证。直接链接始终可用。',preset:'预设'},
 ja:{title:'スタジオのキーボードショートカット',description:'両方のログイン画面へのショートカットを設定します。',owner:'所有者',moderator:'モデレーター',active:'現在',record:'録音',recording:'キー入力を記録中…',finish:'記録終了',save:'保存',reset:'リセット',resetAll:'両方リセット',saved:'このブラウザーに保存しました。',resetBoth:'競合を防ぐため両方をリセットしました。',invalid:'安全でない、または未対応のキーです。Shift + 英数字（最後のみ Tab、Enter、Space 可）、または Ctrl + Alt + Shift + 英字を使用してください。',conflict:'所有者とモデレーターのショートカットを同一、または同じ先頭部分にできません。',storage:'ブラウザーの保存領域を利用できません。',directOwner:'所有者ログイン',directModerator:'モデレーターログイン',instructions:'Shift（または Ctrl + Alt + Shift）を押したまま、英数字を1～3個順番に押して3秒以内に離します。Shift では英数字の後の最後のキーにのみ Tab、Enter、Space を使用できます。単独の入力や他のナビゲーションキー、修飾キーは使用できません。Ctrl + Alt + Shift は英字のみです。',browser:'このブラウザーのみに保存されます。',notAuth:'ショートカットはページ移動のみです。認証は必須で、直接リンクも利用できます。',preset:'プリセット'},
 ko:{title:'스튜디오 키보드 단축키',description:'두 로그인 페이지의 단축키를 설정하세요.',owner:'소유자',moderator:'댓글 관리자',active:'현재',record:'단축키 기록',recording:'키 기록 중…',finish:'기록 완료',save:'저장',reset:'초기화',resetAll:'모두 초기화',saved:'이 브라우저에 저장했습니다.',resetBoth:'충돌을 방지하기 위해 둘 다 초기화했습니다.',invalid:'안전하지 않거나 지원하지 않는 키입니다. Shift + 영문/숫자(마지막 키로 Tab, Enter, Space 가능) 또는 Ctrl + Alt + Shift + 영문만 사용하세요.',conflict:'소유자와 댓글 관리자 단축키가 같거나 동일한 접두 순서를 가질 수 없습니다.',storage:'브라우저 저장 공간을 사용할 수 없습니다.',directOwner:'소유자 로그인',directModerator:'댓글 관리자 로그인',instructions:'Shift(또는 Ctrl + Alt + Shift)를 누른 채 영문/숫자 1~3개를 순서대로 누른 뒤 3초 이내에 놓으세요. Shift에서는 영문/숫자 뒤의 마지막 키로만 Tab, Enter, Space를 사용할 수 있습니다. 단독 사용 및 다른 탐색 키/수정 키 조합은 사용할 수 없습니다. Ctrl + Alt + Shift는 영문만 지원합니다.',browser:'이 브라우저에만 저장됩니다.',notAuth:'단축키는 이동 기능이며 인증은 필수입니다. 직접 링크는 항상 사용할 수 있습니다.',preset:'프리셋'},
 ru:{title:'Клавиатурные сочетания студии',description:'Настройте сочетания для обеих страниц входа.',owner:'Владелец',moderator:'Модератор',active:'Текущее',record:'Записать сочетание',recording:'Запись клавиш…',finish:'Завершить запись',save:'Сохранить',reset:'Сбросить',resetAll:'Сбросить оба',saved:'Сочетание сохранено в этом браузере.',resetBoth:'Оба сочетания сброшены во избежание конфликта.',invalid:'Небезопасное или неподдерживаемое сочетание. Используйте Shift + буквы/цифры (Tab, Enter или пробел только в конце после буквы/цифры) либо Ctrl + Alt + Shift + буквы.',conflict:'Сочетания владельца и модератора не могут совпадать или иметь общий префикс.',storage:'Хранилище браузера недоступно.',directOwner:'Вход владельца',directModerator:'Вход модератора',instructions:'Удерживайте Shift (или Ctrl + Alt + Shift), нажмите 1–3 буквы или цифры по очереди, затем отпустите клавиши в течение трёх секунд. При Shift Tab, Enter или пробел допустимы только последней клавишей после буквы/цифры. Отдельное нажатие, прочие навигационные клавиши и сочетания зарезервированы. Ctrl + Alt + Shift — только буквы.',browser:'Настройки сохраняются только в этом браузере.',notAuth:'Сочетания служат только для навигации. Вход обязателен; прямые ссылки всегда доступны.',preset:'Предустановки'}
};
const pill='liquid-glass-pill-btn inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold';
const keyClass='inline-flex min-w-8 items-center justify-center rounded-md border border-[var(--border-line)] bg-[var(--bg-muted)] px-1.5 py-1 font-mono text-[11px] font-semibold shadow-sm';
const modifierLabel={ctrl:'Ctrl',alt:'Alt',shift:'Shift',meta:'Meta'} as const;
const getPair=()=>({owner:readStudioShortcut('owner'),moderator:readStudioShortcut('moderator')});
type Pair=ReturnType<typeof getPair>;
function Keycaps({config}:{config:StudioShortcutConfig}){
  return <span className="flex flex-wrap items-center gap-1" aria-label={[...config.modifiers.map(m=>modifierLabel[m]),...config.keys.map(k=>k==='space'?'Space':k==='enter'?'Enter':k==='tab'?'Tab':k.toUpperCase())].join(' + ')}>
    {[...config.modifiers.map(m=>modifierLabel[m]),...config.keys.map(k=>k.toUpperCase())].map((key,i)=><kbd className={keyClass} key={i}>{key}</kbd>)}
  </span>;
}
export default function ModeratorShortcutSettings({roles=['owner','moderator']}:{roles?:StudioShortcutRole[]}={}){
  const {language}=useLocale(),t=labels[language]??labels.en;
  const [saved,setSaved]=useState<Pair>(getPair);
  const [draft,setDraft]=useState<Pair>(saved);
  const [recording,setRecording]=useState<StudioShortcutRole|null>(null);
  const [status,setStatus]=useState<{kind:'ok'|'error';message:string}|null>(null);
  const capture=useRef<{config:StudioShortcutConfig;started:number}|null>(null);
  const recordingBefore=useRef<StudioShortcutConfig|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  function finish(){ if(timer.current) clearTimeout(timer.current); timer.current=null; setRecording(null);capture.current=null; }
  function begin(role:StudioShortcutRole){
    if(timer.current)clearTimeout(timer.current);timer.current=null;
    capture.current=null;recordingBefore.current=draft[role];setStatus(null);setRecording(role);
  }
  useEffect(()=>{
    if(!recording)return;
    const role=recording;
    function cancel(message?:string){
      const previous=recordingBefore.current;
      if(previous)setDraft(d=>({...d,[role]:previous}));
      finish();if(message)setStatus({kind:'error',message});
    }
    function onKeyDown(e:KeyboardEvent){
      if(e.repeat||isEditableEventTarget(e.target))return;
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();return;}
      if(isStudioModifierKey(e.key))return;
      const key=normalizeStudioKey(e);
      if(!key){cancel(t.invalid);return;}
      const current=capture.current;
      const mods=getStudioModifiers(e);
      if(current&&!matchesStudioModifiers(e,current.config)){cancel(t.invalid);return;}
      const candidate=validateStudioShortcut({modifiers:mods,keys:[...(current?.config.keys??[]),key]});
      if(!candidate){cancel(t.invalid);return;}
      const now=Date.now();
      if(current&&now-current.started>3000){finish();return;}
      e.preventDefault();e.stopPropagation();
      capture.current={config:candidate,started:current?.started??now};
      setDraft(d=>({...d,[role]:candidate}));
      if(!current)timer.current=setTimeout(finish,3000);
      if(candidate.keys.length===3||['tab','enter','space'].includes(key))finish();
    }
    function onKeyUp(e:KeyboardEvent){if(capture.current&& !matchesStudioModifiers(e,capture.current.config))finish();}
    function onBlur(){finish();}
    window.addEventListener('keydown',onKeyDown,true);window.addEventListener('keyup',onKeyUp,true);window.addEventListener('blur',onBlur);
    return()=>{window.removeEventListener('keydown',onKeyDown,true);window.removeEventListener('keyup',onKeyUp,true);window.removeEventListener('blur',onBlur);if(timer.current)clearTimeout(timer.current);timer.current=null;};
  },[recording,t]);
  function report(result:StudioShortcutWriteResult){
    if(result.ok){const next=getPair();setSaved(next);setDraft(next);setStatus({kind:'ok',message:result.resetBoth?t.resetBoth:t.saved});}
    else setStatus({kind:'error',message:result.error==='conflict'?t.conflict:result.error==='invalid'?t.invalid:t.storage});
  }
  function choose(role:StudioShortcutRole,config:StudioShortcutConfig){finish();setDraft(d=>({...d,[role]:config}));setStatus(null);}
  const conflict=studioShortcutsConflict(draft.owner,draft.moderator);
  const showBoth=roles.includes('owner')&&roles.includes('moderator');
  return <section className="liquid-glass-card space-y-4 rounded-[18px] border border-[var(--border-line)] p-4 sm:p-5" data-testid="moderator-shortcut-settings" aria-label={t.title}>
    <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className="flex items-center gap-2 text-sm font-bold"><Keyboard size={17} aria-hidden className="shrink-0 text-[var(--accent)]"/>{t.title}</h3><p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{showBoth?t.description:t[roles[0]??'moderator']}</p></div>
      {showBoth&&<button type="button" className={pill} onClick={()=>{finish();report(resetAllStudioShortcuts());}}><RotateCcw size={13}/>{t.resetAll}</button>}</div>
    <div className="grid gap-3 md:grid-cols-2">{roles.map(role=><fieldset key={role} className="min-w-0 space-y-3 rounded-xl border border-[var(--border-line)] p-3">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide">{t[role]}</legend>
      <p className="text-xs text-[var(--text-muted)]">{t.active}: <span className="inline-flex"><Keycaps config={saved[role]}/></span></p>
      <div className="flex min-h-11 items-center justify-center rounded-lg border border-dashed border-[var(--border-line)] px-2 py-2"><Keycaps config={draft[role]}/></div>
      <div className="flex flex-wrap gap-1.5 items-center"><span className="text-xs text-[var(--text-muted)]">{t.preset}:</span>{(role==='owner'?[defaultStudioShortcut('owner')]:MODERATOR_SHORTCUT_PRESETS).map((preset,i)=><button key={i} type="button" disabled={recording!==null} className={pill+(sameStudioShortcut(draft[role],preset)?' border-[var(--accent)]':'')} onClick={()=>choose(role,preset)}><Keycaps config={preset}/></button>)}</div>
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid={'studio-shortcut-record-'+role} className={pill+(recording===role?' bg-[var(--accent-btn)] text-white':'')} disabled={recording!==null&&recording!==role} onClick={()=>recording===role?finish():begin(role)} aria-pressed={recording===role}><Keyboard size={14}/>{recording===role?t.finish:t.record}</button>
        <button type="button" data-testid={'studio-shortcut-save-'+role} disabled={recording!==null||conflict} onClick={()=>report(saveStudioShortcut(role,draft[role]))} className={pill+' bg-[var(--accent-btn)] text-white disabled:opacity-50'}><Check size={14}/>{t.save}</button>
        <button type="button" className={pill} disabled={recording!==null} onClick={()=>report(showBoth?resetStudioShortcut(role):saveStudioShortcut(role,defaultStudioShortcut(role)))}><RotateCcw size={14}/>{t.reset}</button>
      </div>
      {recording===role&&<p role="status" className="text-xs font-semibold text-[var(--accent)]">{t.recording}</p>}
    </fieldset>)}</div>
    {conflict&&<p role="alert" className="text-xs text-red-600 dark:text-red-400">{t.conflict}</p>}
    {status&&<p role={status.kind==='error'?'alert':'status'} className={'text-xs '+(status.kind==='error'?'text-red-600 dark:text-red-400':'text-emerald-700 dark:text-emerald-400')}>{status.message}</p>}
    <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.instructions} {t.browser}</p>
    <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-muted)]"><ShieldCheck size={15} aria-hidden className="mt-0.5 shrink-0 text-[var(--accent)]"/><span>{t.notAuth}</span></p>
    <div className="flex flex-wrap gap-2">{roles.includes('owner')&&<a className={pill} href="/admin" target="_blank" rel="noopener noreferrer">{t.directOwner}<ExternalLink size={13}/></a>}{roles.includes('moderator')&&<a className={pill} href="/moderator" target="_blank" rel="noopener noreferrer">{t.directModerator}<ExternalLink size={13}/></a>}</div>
  </section>;
}
