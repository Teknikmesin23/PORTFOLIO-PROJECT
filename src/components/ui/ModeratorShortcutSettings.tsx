import { useState } from 'react';
import { Check, ExternalLink, Keyboard, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/src/context/PreferencesContext';

export type ModeratorShortcut = 'mz'|'mo'|'mx';
export const MODERATOR_SHORTCUT_STORAGE_KEY = 'daffa_moderator_shortcut';
const presets:ReadonlyArray<{value:ModeratorShortcut;last:string}> = [
  {value:'mz',last:'Z'},{value:'mo',last:'O'},{value:'mx',last:'X'}
];
function readShortcut():ModeratorShortcut {
  try {
    const value=window.localStorage.getItem(MODERATOR_SHORTCUT_STORAGE_KEY);
    return value==='mo'||value==='mx'?value:'mz';
  }catch{return 'mz';}
}
type Copy={title:string;description:string;default:string;save:string;saved:string;error:string;browser:string;owner:string;access:string;instructions:string;notAuth:string};
const labels:Record<string,Copy>={
 en:{title:'Moderator keyboard shortcut',description:'Choose a dedicated keyboard shortcut for the moderator sign-in page.',default:'Default',save:'Save shortcut',saved:'Shortcut saved for this browser.',error:'Browser storage is unavailable. The shortcut could not be saved.',browser:'This preference applies only to the current browser.',owner:'The owner shortcut Shift + D + Z remains unchanged.',access:'Open moderator sign-in',instructions:'On a desktop or tablet with a physical keyboard, hold Shift, press M, then the selected letter within three seconds.',notAuth:'This is a navigation shortcut only. Signing in is still required.'},
 id:{title:'Pintasan keyboard moderator',description:'Pilih pintasan khusus untuk membuka halaman masuk moderator.',default:'Bawaan',save:'Simpan pintasan',saved:'Pintasan disimpan untuk browser ini.',error:'Penyimpanan browser tidak tersedia. Pintasan gagal disimpan.',browser:'Pengaturan ini hanya berlaku di browser yang sedang digunakan.',owner:'Pintasan pemilik Shift + D + Z tidak berubah.',access:'Buka halaman masuk moderator',instructions:'Di desktop atau tablet dengan keyboard fisik, tahan Shift, tekan M, lalu huruf pilihan dalam tiga detik.',notAuth:'Pintasan hanya membuka halaman masuk. Autentikasi tetap diperlukan.'},
 'zh-CN':{title:'版主键盘快捷键',description:'选择打开版主登录页面的专用快捷键。',default:'默认',save:'保存快捷键',saved:'快捷键已保存到当前浏览器。',error:'浏览器存储不可用，无法保存快捷键。',browser:'此设置仅适用于当前浏览器。',owner:'所有者快捷键 Shift + D + Z 保持不变。',access:'打开版主登录',instructions:'在配备实体键盘的电脑或平板上，按住 Shift，按 M，再于三秒内按所选字母。',notAuth:'快捷键仅用于导航。仍需要登录验证。'},
 ja:{title:'モデレーターのキーボードショートカット',description:'モデレーターのログインページを開くショートカットを選択します。',default:'既定',save:'保存',saved:'現在のブラウザーに保存しました。',error:'ブラウザーのストレージが利用できず保存できませんでした。',browser:'この設定は現在のブラウザーにのみ適用されます。',owner:'所有者の Shift + D + Z は変更されません。',access:'モデレーターログインを開く',instructions:'物理キーボードのあるPCやタブレットで Shift を押したまま M、続いて選択した文字を3秒以内に押します。',notAuth:'これはページを開くためのショートカットです。ログインは必要です。'},
 ko:{title:'댓글 관리자 키보드 단축키',description:'댓글 관리자 로그인 페이지를 여는 전용 단축키를 선택하세요.',default:'기본값',save:'단축키 저장',saved:'현재 브라우저에 저장되었습니다.',error:'브라우저 저장 공간을 사용할 수 없어 저장하지 못했습니다.',browser:'이 설정은 현재 브라우저에만 적용됩니다.',owner:'소유자 단축키 Shift + D + Z는 그대로 유지됩니다.',access:'관리자 로그인 열기',instructions:'물리 키보드가 있는 데스크톱 또는 태블릿에서 Shift를 누른 채 M을 누르고 3초 이내에 선택한 문자를 누르세요.',notAuth:'페이지 이동용 단축키입니다. 로그인은 여전히 필요합니다.'},
 ru:{title:'Клавиатурное сокращение модератора',description:'Выберите сочетание для открытия страницы входа модератора.',default:'По умолчанию',save:'Сохранить',saved:'Сочетание сохранено для этого браузера.',error:'Хранилище браузера недоступно. Сохранить настройку не удалось.',browser:'Настройка действует только в текущем браузере.',owner:'Сочетание владельца Shift + D + Z не меняется.',access:'Открыть вход модератора',instructions:'На компьютере или планшете с физической клавиатурой удерживайте Shift, нажмите M, затем выбранную букву в течение трёх секунд.',notAuth:'Сочетание лишь открывает страницу. Вход всё равно необходим.'}
};
const pill='liquid-glass-pill-btn inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold';
const keyClass='inline-flex min-w-8 items-center justify-center rounded-md border border-[var(--border-line)] bg-[var(--bg-muted)] px-1.5 py-1 font-mono text-[11px] font-semibold shadow-sm';
export default function ModeratorShortcutSettings(){
 const {language}=useLocale(),t=labels[language]??labels.en;
 const [saved,setSaved]=useState<ModeratorShortcut>(readShortcut);
 const [selected,setSelected]=useState<ModeratorShortcut>(saved);
 const [status,setStatus]=useState<'saved'|'error'|null>(null);
 function save(){
   try{
     window.localStorage.setItem(MODERATOR_SHORTCUT_STORAGE_KEY,selected);
     setSaved(selected);setStatus('saved');
     window.dispatchEvent(new CustomEvent('daffa-moderator-shortcut-change',{detail:selected}));
   }catch{setStatus('error');}
 }
 return <section className="liquid-glass-card space-y-3 rounded-[18px] border border-[var(--border-line)] p-4 sm:p-5" data-testid="moderator-shortcut-settings" aria-label={t.title}>
   <div className="flex flex-wrap items-start justify-between gap-2">
     <div className="min-w-0"><h3 className="flex items-center gap-2 text-sm font-bold"><Keyboard size={17} aria-hidden="true" className="shrink-0 text-[var(--accent)]"/>{t.title}</h3><p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{t.description}</p></div>
     <a className={pill} href="/moderator" target="_blank" rel="noopener noreferrer">{t.access}<ExternalLink size={13} aria-hidden="true"/></a>
   </div>
   <fieldset><legend className="sr-only">{t.title}</legend><div className="grid gap-2 sm:grid-cols-3">
     {presets.map(option=><label key={option.value} className={'flex min-w-0 cursor-pointer flex-col gap-2 rounded-xl border p-3 transition '+(selected===option.value?'border-[var(--accent)] bg-[var(--accent)]/5':'border-[var(--border-line)] bg-[var(--bg-muted)]/20')}>
       <div className="flex items-center justify-between gap-2"><input type="radio" name="moderator-shortcut" value={option.value} checked={selected===option.value} onChange={()=>{setSelected(option.value);setStatus(null);}} aria-label={'Shift + M + '+option.last} className="accent-[var(--accent)]"/>{option.value==='mz'&&<span className="text-[10px] font-semibold text-[var(--text-muted)]">{t.default}</span>}{saved===option.value&&<Check size={13} aria-hidden="true" className="text-[var(--accent)]"/>}</div>
       <span className="flex flex-wrap items-center gap-1"><kbd className={keyClass}>Shift</kbd><kbd className={keyClass}>M</kbd><kbd className={keyClass}>{option.last}</kbd></span>
     </label>)}
   </div></fieldset>
   <button type="button" className={pill+' bg-[var(--accent-btn)] text-white'} onClick={save}>{t.save}</button>
   {status&&<p role={status==='error'?'alert':'status'} className={'text-xs '+(status==='error'?'text-red-600 dark:text-red-400':'text-emerald-700 dark:text-emerald-400')}>{status==='error'?t.error:t.saved}</p>}
   <p className="text-xs leading-relaxed text-[var(--text-muted)]">{t.instructions} {t.browser}</p>
   <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-muted)]"><ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--accent)]"/><span>{t.notAuth} {t.owner}</span></p>
 </section>;
}
