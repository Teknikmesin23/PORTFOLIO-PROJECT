import {getCommentUi} from '@/src/data/commentUiTranslations';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {AlertCircle,ArrowRight,Check,Eye,EyeOff,Loader2,Lock,ShieldCheck,X} from 'lucide-react';
import type {CommentsLocalePack} from '@/src/data/commentsTranslations';
import {useLocale} from '@/src/context/PreferencesContext';
import {signInAsVerifiedAdmin} from '@/src/utils/supabaseComments';
import './admin-login-dialog.css';

interface AdminLoginDialogProps {isOpen:boolean;copy:CommentsLocalePack;onClose:()=>void;onSuccess:()=>void;}
const successCopy={en:['Identity verified','Opening Content Studio…'],id:['Identitas terverifikasi','Membuka Content Studio…'],'zh-CN':['身份已验证','正在打开内容工作室…'],ja:['本人確認が完了しました','コンテンツスタジオを開いています…'],ko:['본인 확인 완료','콘텐츠 스튜디오를 여는 중…'],ru:['Личность подтверждена','Открываем Content Studio…']} as const;
const siteLogo='https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';
export default function AdminLoginDialog({isOpen,copy,onClose,onSuccess}:AdminLoginDialogProps){
 const {language}=useLocale();const ui=getCommentUi(language);const [successTitle,successText]=successCopy[language]||successCopy.en;
 const [password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[submitting,setSubmitting]=useState(false),[verified,setVerified]=useState(false),[errorText,setErrorText]=useState<string|null>(null);
 const inputRef=useRef<HTMLInputElement>(null),panelRef=useRef<HTMLDivElement>(null),timerRef=useRef<number|null>(null),activeRef=useRef(false),lockRef=useRef(false);
 const callbacks=useRef({onClose,onSuccess});callbacks.current={onClose,onSuccess};
 const close=()=>{if(lockRef.current)return;setPassword('');setShowPassword(false);setErrorText(null);callbacks.current.onClose();};
 useEffect(()=>{if(!isOpen){setPassword('');setShowPassword(false);setErrorText(null);setSubmitting(false);setVerified(false);lockRef.current=false;return;}
  activeRef.current=true;const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;const focusTimer=window.setTimeout(()=>inputRef.current?.focus(),25);
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();if(!lockRef.current){setPassword('');setShowPassword(false);setErrorText(null);callbacks.current.onClose();}return;}if(event.key!=='Tab')return;
   const items=Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),[tabindex="0"]')||[]);if(!items.length){event.preventDefault();return;}const first=items[0],last=items[items.length-1];if(event.shiftKey&&(document.activeElement===first||!panelRef.current?.contains(document.activeElement))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||!panelRef.current?.contains(document.activeElement))){event.preventDefault();first.focus();}};
  document.addEventListener('keydown',key,true);return()=>{activeRef.current=false;window.clearTimeout(focusTimer);if(timerRef.current!==null)window.clearTimeout(timerRef.current);document.removeEventListener('keydown',key,true);if(previous?.isConnected)previous.focus();};
 },[isOpen]);
 if(!isOpen)return null;
 const handleSubmit=async(event:FormEvent)=>{event.preventDefault();if(lockRef.current)return;if(!password){setErrorText(copy.adminErrorWrongPassword);inputRef.current?.focus();return;}
  lockRef.current=true;setSubmitting(true);setErrorText(null);
  try{const outcome=await signInAsVerifiedAdmin(password);if(!activeRef.current)return;
   if(outcome.ok){setPassword('');setShowPassword(false);setSubmitting(false);setVerified(true);
    const enter=()=>{if(!activeRef.current)return;callbacks.current.onSuccess();callbacks.current.onClose();};
    if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)enter();else timerRef.current=window.setTimeout(enter,650);return;
   }
   setErrorText(outcome.code==='not_configured'?copy.adminErrorNotConfigured:outcome.code==='not_authorized'?copy.adminErrorNotAuthorized:copy.adminErrorWrongPassword);
  }catch{if(activeRef.current)setErrorText(copy.adminErrorWrongPassword);}
  if(activeRef.current){lockRef.current=false;setSubmitting(false);window.requestAnimationFrame(()=>inputRef.current?.focus());}
 };
 return <div role="dialog" aria-modal="true" aria-labelledby="admin-login-dialog-title" data-testid="admin-login-dialog" className="av-overlay">
  <div aria-hidden="true" className="av-backdrop" onClick={close}/>
  <div ref={panelRef} className="av-card liquid-glass-card" aria-busy={submitting}>
   <div className="av-chrome liquid-glass-chrome"><span className="av-window-dots" aria-hidden="true"><i/><i/><i/></span><span className="av-chrome-label"><Lock size={12}/> {ui.t('contentStudio').toUpperCase()}</span><button type="button" data-testid="admin-dialog-close-btn" className="av-close" aria-label={copy.adminCloseBtn} title={copy.adminCloseBtn} disabled={submitting||verified} onClick={close}><X size={17}/></button></div>
   {verified?<div className="av-success" role="status" aria-live="polite"><div className="av-success-icon"><Check size={43} strokeWidth={2.5}/></div><h2 id="admin-login-dialog-title">{successTitle}</h2><p>{successText}</p><div className="av-success-progress" aria-hidden="true"><i/></div></div>:
   <form onSubmit={handleSubmit} className="av-body" noValidate><div className="av-mark"><img src={siteLogo} width="60" height="60" alt="DAFFA ZAIN"/><span aria-hidden="true"><ShieldCheck size={16}/></span></div><h2 id="admin-login-dialog-title">{copy.adminDialogTitle}</h2><p className="av-description">{copy.adminDialogSubtitle}</p>
    <label className="av-label" htmlFor="admin-password-input">{copy.adminPasswordLabel}</label>
    <div className={'av-password liquid-glass-well'+(errorText?' is-error':'')}><Lock size={16} aria-hidden="true"/><input ref={inputRef} id="admin-password-input" data-testid="admin-password-input" type={showPassword?'text':'password'} autoComplete="current-password" value={password} disabled={submitting} onChange={event=>{setPassword(event.target.value);if(errorText)setErrorText(null);}} placeholder={copy.adminPasswordPlaceholder} aria-invalid={Boolean(errorText)} aria-describedby={errorText?'av-error':undefined} className={!showPassword&&password?'av-masked':''}/><button type="button" data-testid="admin-toggle-password-btn" className="av-eye" aria-label={showPassword?copy.adminHidePasswordLabel:copy.adminShowPasswordLabel} title={showPassword?copy.adminHidePasswordLabel:copy.adminShowPasswordLabel} aria-pressed={showPassword} disabled={submitting} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
    {errorText&&<div id="av-error" role="alert" data-testid="admin-login-error" className="av-error"><AlertCircle size={16}/><span>{errorText}</span></div>}
    <button type="submit" className="av-submit" data-testid="admin-login-submit-btn" disabled={submitting}>{submitting?<><Loader2 size={17} className="av-spinner" aria-hidden="true"/>{copy.adminLoggingInBtn}</>:<>{copy.adminLoginBtn}<ArrowRight size={17} aria-hidden="true"/></>}</button>
    <button type="button" className="av-cancel" onClick={close} disabled={submitting}>{copy.adminCloseBtn}</button>
   </form>}
  </div>
 </div>;
}
