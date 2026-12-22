import {useEffect,useRef,useState,type FormEvent} from 'react';
import {AlertCircle,ArrowRight,Check,Eye,EyeOff,Loader2,Lock,ShieldCheck,X} from 'lucide-react';
import type {CommentsLocalePack} from '@/src/data/commentsTranslations';
import {useLocale} from '@/src/context/PreferencesContext';
import {getSupabaseClient,signInAsVerifiedAdmin} from '@/src/utils/supabaseComments';
import './admin-login-dialog.css';

interface AdminLoginDialogProps {isOpen:boolean;copy:CommentsLocalePack;onClose:()=>void;onSuccess:()=>void;}
const successCopy={en:['Identity verified','Opening Content Studio…'],id:['Identitas terverifikasi','Membuka Content Studio…'],'zh-CN':['身份已验证','正在打开内容工作室…'],ja:['本人確認が完了しました','コンテンツスタジオを開いています…'],ko:['본인 확인 완료','콘텐츠 스튜디오를 여는 중…'],ru:['Личность подтверждена','Открываем Content Studio…']} as const;
const pinCopy={
 en:{label:'Six-digit owner PIN',placeholder:'Enter 6-digit PIN',recovery:'Use recovery password instead',pin:'Use six-digit PIN instead',pinHint:'Enter your owner PIN. The shortcut only opens this sign-in dialog.',invalid:'Enter exactly six digits.',characters:'Use digits 0–9 only. No letters, spaces or symbols.',tooLong:'The PIN cannot contain more than six digits.',failed:'PIN sign-in failed. Check the PIN, try again later, or use your recovery password.'},
 id:{label:'PIN pemilik 6 digit',placeholder:'Masukkan PIN 6 digit',recovery:'Gunakan kata sandi pemulihan',pin:'Gunakan PIN 6 digit',pinHint:'Masukkan PIN pemilik. Pintasan hanya membuka dialog masuk ini.',invalid:'Masukkan tepat enam digit.',characters:'Gunakan angka 0–9 saja. Huruf, spasi, dan simbol tidak diperbolehkan.',tooLong:'PIN tidak boleh lebih dari enam digit.',failed:'Gagal masuk dengan PIN. Periksa PIN, coba lagi nanti, atau gunakan kata sandi pemulihan.'},
 'zh-CN':{label:'所有者六位 PIN',placeholder:'请输入六位 PIN',recovery:'改用恢复密码',pin:'改用六位 PIN',pinHint:'请输入所有者 PIN。快捷键仅打开登录窗口。',invalid:'请输入恰好六位数字。',characters:'仅允许数字 0–9，不允许字母、空格或符号。',tooLong:'PIN 不得超过六位数字。',failed:'PIN 登录失败。请检查 PIN、稍后重试或使用恢复密码。'},
 ja:{label:'所有者の6桁 PIN',placeholder:'6桁の PIN を入力',recovery:'復旧用パスワードを使用',pin:'6桁 PIN を使用',pinHint:'所有者の PIN を入力してください。ショートカットはログイン画面を開くためのものです。',invalid:'6桁の数字を入力してください。',characters:'数字0〜9のみ入力できます。文字、空白、記号は使えません。',tooLong:'PIN は6桁以下です。',failed:'PIN ログインに失敗しました。PIN を確認するか、後で再試行、または復旧用パスワードを使用してください。'},
 ko:{label:'소유자 6자리 PIN',placeholder:'6자리 PIN 입력',recovery:'복구 비밀번호 사용',pin:'6자리 PIN 사용',pinHint:'소유자 PIN을 입력하세요. 단축키는 로그인 창을 여는 용도입니다.',invalid:'숫자 6자리를 입력하세요.',characters:'숫자 0–9만 허용되며 문자, 공백, 기호는 사용할 수 없습니다.',tooLong:'PIN은 6자리를 넘을 수 없습니다.',failed:'PIN 로그인에 실패했습니다. PIN을 확인하거나 나중에 재시도 또는 복구 비밀번호를 사용하세요.'},
 ru:{label:'Шестизначный PIN владельца',placeholder:'Введите PIN из 6 цифр',recovery:'Использовать пароль восстановления',pin:'Использовать шестизначный PIN',pinHint:'Введите PIN владельца. Сочетание клавиш только открывает окно входа.',invalid:'Введите ровно шесть цифр.',characters:'Разрешены только цифры 0–9, без букв, пробелов и символов.',tooLong:'PIN не может содержать более шести цифр.',failed:'Не удалось войти по PIN. Проверьте PIN, повторите позже или используйте пароль восстановления.'}
} as const;
type LoginOutcome = {ok:true}|{ok:false;code:'not_configured'|'invalid_credentials'|'not_authorized'};
async function signInOwnerPin(pin:string,active:()=>boolean):Promise<LoginOutcome>{
 const client=getSupabaseClient();if(!client)return {ok:false,code:'not_configured'};
 let sessionInstalled=false;
 try{
  const result=await client.functions.invoke('studio-pin-login',{body:{role:'owner',pin}});
  const tokens=result.data as {access_token?:unknown;refresh_token?:unknown;ok?:boolean;error?:unknown}|null;
  if(result.error||tokens?.error||tokens?.ok===false||typeof tokens?.access_token!=='string'||typeof tokens?.refresh_token!=='string'||!tokens.access_token||!tokens.refresh_token)
   return {ok:false,code:'invalid_credentials'};
  if(!active())return {ok:false,code:'invalid_credentials'};
  const session=await client.auth.setSession({access_token:tokens.access_token,refresh_token:tokens.refresh_token});
  if(session.error||!session.data.session||!session.data.user){
   await client.auth.signOut({scope:'local'}).catch(()=>undefined);
   return {ok:false,code:'invalid_credentials'};
  }
  sessionInstalled=true;
  const verified=await client.rpc('verify_admin_status');
  if(!active()||verified.error||!verified.data||typeof verified.data!=='object'||(verified.data as {is_admin?:unknown}).is_admin!==true){
   await client.auth.signOut({scope:'local'}).catch(()=>undefined);
   return {ok:false,code:'not_authorized'};
  }
  return {ok:true};
 }catch{if(sessionInstalled)await client.auth.signOut({scope:'local'}).catch(()=>undefined);return {ok:false,code:'invalid_credentials'};}
}
const siteLogo='https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';
export default function AdminLoginDialog({isOpen,copy,onClose,onSuccess}:AdminLoginDialogProps){
 const {language}=useLocale();const [successTitle,successText]=successCopy[language]||successCopy.en;const pc=pinCopy[language]||pinCopy.en;
 const [mode,setMode]=useState<'pin'|'password'>('pin');
 const [password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[submitting,setSubmitting]=useState(false),[verified,setVerified]=useState(false),[errorText,setErrorText]=useState<string|null>(null);
 const inputRef=useRef<HTMLInputElement>(null),panelRef=useRef<HTMLDivElement>(null),timerRef=useRef<number|null>(null),activeRef=useRef(false),lockRef=useRef(false);
 const callbacks=useRef({onClose,onSuccess});callbacks.current={onClose,onSuccess};
 const close=()=>{if(lockRef.current)return;setPassword('');setMode('pin');setShowPassword(false);setErrorText(null);callbacks.current.onClose();};
 useEffect(()=>{if(!isOpen){setPassword('');setMode('pin');setShowPassword(false);setErrorText(null);setSubmitting(false);setVerified(false);lockRef.current=false;return;}
  activeRef.current=true;const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;const focusTimer=window.setTimeout(()=>inputRef.current?.focus(),25);
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();if(!lockRef.current){setPassword('');setShowPassword(false);setErrorText(null);callbacks.current.onClose();}return;}if(event.key!=='Tab')return;
   const items=Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),[tabindex="0"]')||[]);if(!items.length){event.preventDefault();return;}const first=items[0],last=items[items.length-1];if(event.shiftKey&&(document.activeElement===first||!panelRef.current?.contains(document.activeElement))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||!panelRef.current?.contains(document.activeElement))){event.preventDefault();first.focus();}};
  document.addEventListener('keydown',key,true);return()=>{activeRef.current=false;window.clearTimeout(focusTimer);if(timerRef.current!==null)window.clearTimeout(timerRef.current);document.removeEventListener('keydown',key,true);if(previous?.isConnected)previous.focus();};
 },[isOpen]);
 if(!isOpen)return null;
 const validatePinInsertion=(text:string,input:HTMLInputElement):boolean=>{
  if(/[^0-9]/.test(text)){setErrorText(pc.characters);return false;}
  const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;
  if(input.value.length-(end-start)+text.length>6){setErrorText(pc.tooLong);return false;}
  return true;
 };
 const switchMode=()=>{if(lockRef.current)return;setMode(value=>value==='pin'?'password':'pin');setPassword('');setShowPassword(false);setErrorText(null);window.requestAnimationFrame(()=>inputRef.current?.focus());};
 const handleSubmit=async(event:FormEvent)=>{event.preventDefault();if(lockRef.current)return;
  const isPin=mode==='pin';
  if(isPin?!/^[0-9]{6}$/.test(password):!password){setErrorText(isPin?pc.invalid:copy.adminErrorWrongPassword);setPassword('');inputRef.current?.focus();return;}
  lockRef.current=true;setSubmitting(true);setErrorText(null);
  try{const outcome=isPin?await signInOwnerPin(password,()=>activeRef.current):await signInAsVerifiedAdmin(password);if(!activeRef.current){if(outcome.ok)await getSupabaseClient()?.auth.signOut({scope:'local'}).catch(()=>undefined);return;}
   setPassword('');setShowPassword(false);
   if(outcome.ok){setSubmitting(false);setVerified(true);
    const enter=()=>{if(!activeRef.current)return;callbacks.current.onSuccess();callbacks.current.onClose();};
    if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)enter();else timerRef.current=window.setTimeout(enter,650);return;
   }
   setErrorText(outcome.code==='not_configured'?copy.adminErrorNotConfigured:outcome.code==='not_authorized'?copy.adminErrorNotAuthorized:isPin?pc.failed:copy.adminErrorWrongPassword);
  }catch{if(activeRef.current){setPassword('');setShowPassword(false);setErrorText(isPin?pc.failed:copy.adminErrorWrongPassword);}}
  if(activeRef.current){lockRef.current=false;setSubmitting(false);window.requestAnimationFrame(()=>inputRef.current?.focus());}
 };
 return <div role="dialog" aria-modal="true" aria-labelledby="admin-login-dialog-title" data-testid="admin-login-dialog" className="av-overlay">
  <div aria-hidden="true" className="av-backdrop" onClick={close}/>
  <div ref={panelRef} className="av-card liquid-glass-card" aria-busy={submitting}>
   <div className="av-chrome liquid-glass-chrome"><span className="av-window-dots" aria-hidden="true"><i/><i/><i/></span><span className="av-chrome-label"><Lock size={12}/> CONTENT STUDIO</span><button type="button" data-testid="admin-dialog-close-btn" className="av-close" aria-label={copy.adminCloseBtn} title={copy.adminCloseBtn} disabled={submitting||verified} onClick={close}><X size={17}/></button></div>
   {verified?<div className="av-success" role="status" aria-live="polite"><div className="av-success-icon"><Check size={43} strokeWidth={2.5}/></div><h2 id="admin-login-dialog-title">{successTitle}</h2><p>{successText}</p><div className="av-success-progress" aria-hidden="true"><i/></div></div>:
   <form onSubmit={handleSubmit} className="av-body" noValidate><div className="av-mark"><img src={siteLogo} width="60" height="60" alt="DAFFA ZAIN"/><span aria-hidden="true"><ShieldCheck size={16}/></span></div><h2 id="admin-login-dialog-title">{copy.adminDialogTitle}</h2><p className="av-description">{mode==='pin'?pc.pinHint:copy.adminDialogSubtitle}</p>
    <label className="av-label" htmlFor={mode==='pin'?'admin-pin-input':'admin-password-input'}>{mode==='pin'?pc.label:copy.adminPasswordLabel}</label>
    <div className={'av-password liquid-glass-well'+(errorText?' is-error':'')}>
     <Lock size={16} aria-hidden="true"/>
     <input ref={inputRef} id={mode==='pin'?'admin-pin-input':'admin-password-input'} data-testid={mode==='pin'?'admin-pin-input':'admin-password-input'} type={mode==='password'&&showPassword?'text':'password'} inputMode={mode==='pin'?'numeric':undefined} maxLength={mode==='pin'?6:undefined} pattern={mode==='pin'?'[0-9]{6}':undefined} autoComplete={mode==='pin'?'off':'current-password'} value={password} disabled={submitting} onKeyDown={event=>{if(mode==='pin'&&event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!validatePinInsertion(event.key,event.currentTarget))event.preventDefault();}} onPaste={event=>{if(mode==='pin'&&!validatePinInsertion(event.clipboardData.getData('text'),event.currentTarget))event.preventDefault();}} onBeforeInput={event=>{if(mode!=='pin')return;const data=(event.nativeEvent as InputEvent).data;if(typeof data==='string'&&data&&!validatePinInsertion(data,event.currentTarget))event.preventDefault();}} onChange={event=>{const value=event.target.value;if(mode==='pin'){if(/[^0-9]/.test(value)){setErrorText(pc.characters);return;}if(value.length>6){setErrorText(pc.tooLong);return;}}setPassword(value);if(errorText)setErrorText(null);}} placeholder={mode==='pin'?pc.placeholder:copy.adminPasswordPlaceholder} aria-invalid={Boolean(errorText)} aria-describedby={errorText?'av-error':undefined} className={(mode==='pin'||!showPassword)&&password?'av-masked':''}/>
     {mode==='password'?<button type="button" data-testid="admin-toggle-password-btn" className="av-eye" aria-label={showPassword?copy.adminHidePasswordLabel:copy.adminShowPasswordLabel} title={showPassword?copy.adminHidePasswordLabel:copy.adminShowPasswordLabel} aria-pressed={showPassword} disabled={submitting} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>:<span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center"><ShieldCheck size={17}/></span>}
    </div>
    {errorText&&<div id="av-error" role="alert" data-testid="admin-login-error" className="av-error"><AlertCircle size={16}/><span>{errorText}</span></div>}
    <button type="submit" className="av-submit" data-testid="admin-login-submit-btn" disabled={submitting}>{submitting?<><Loader2 size={17} className="av-spinner" aria-hidden="true"/>{copy.adminLoggingInBtn}</>:<>{copy.adminLoginBtn}<ArrowRight size={17} aria-hidden="true"/></>}</button>
    <button type="button" className="av-cancel" onClick={switchMode} disabled={submitting}>{mode==='pin'?pc.recovery:pc.pin}</button>
    <button type="button" className="av-cancel" onClick={close} disabled={submitting}>{copy.adminCloseBtn}</button>
   </form>}
  </div>
 </div>;
}
