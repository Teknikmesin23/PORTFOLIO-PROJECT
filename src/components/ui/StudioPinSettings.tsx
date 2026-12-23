import {useEffect,useState} from 'react';
import {AlertCircle} from 'lucide-react';
import './admin-login-dialog.css';
import type {SupabaseClient} from '@supabase/supabase-js';
import {useLocale} from '@/src/context/PreferencesContext';
type Role='owner'|'moderator';
type Action='set-own'|'set-moderator'|'provision';
type Status={pin_enabled:boolean;moderator:{user_id:string;pin_enabled:boolean}|null};
const valid=(s:string)=>/^\d{6}$/.test(s)&&! /^(\d)\1{5}$/.test(s)&&!['123456','654321','012345','543210','123123','112233','121212'].includes(s);
export default function StudioPinSettings({client,role,onSignOut}:{client:SupabaseClient;role:Role;onSignOut:()=>void|Promise<void>}){
 const {language}=useLocale();const lengthText=({en:['PIN is too short.','Maximum 6 digits.'],id:['PIN kurang dari 6 angka.','Maksimal 6 angka.'],'zh-CN':['PIN 不足六位。','最多六位数字。'],ja:['PIN が6桁未満です。','最大6桁です。'],ko:['PIN이 6자리 미만입니다.','최대 6자리입니다.'],ru:['PIN короче 6 цифр.','Максимум 6 цифр.']} as const)[language];
 const [status,setStatus]=useState<Status|null>(null),[kind,setKind]=useState<'pin'|'password'>('password'),[credential,setCredential]=useState(''),[pin,setPin]=useState(''),[again,setAgain]=useState(''),[name,setName]=useState(''),[email,setEmail]=useState(''),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[validation,setValidation]=useState('');
 const action:Action=role==='owner'?(status?.moderator?'set-moderator':'provision'):'set-own';
 const clear=()=>{setCredential('');setPin('');setAgain('');setConfirm(false);setValidation('');};
 const refresh=async()=>{try{const {data,error}=await client.functions.invoke('studio-pin-settings',{body:{action:'status'}});if(error||!data?.ok||data.role!==role)throw Error();setStatus(data);setKind(role==='moderator'&&data.pin_enabled?'pin':'password');}catch{setNotice('PIN service unavailable. Your existing recovery password is unchanged.');}};
 useEffect(()=>{let live=true;void (async()=>{try{const {data,error}=await client.functions.invoke('studio-pin-settings',{body:{action:'status'}});if(!live)return;if(error||!data?.ok||data.role!==role)throw Error();setStatus(data);setKind(role==='moderator'&&data.pin_enabled?'pin':'password');}catch{if(live)setNotice('PIN service unavailable. Your existing recovery password is unchanged.');}})();return()=>{live=false;};},[client,role]);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(busy||!status||!confirm||!credential||action!=='set-own'&&kind!=='password'||action==='provision'&&name.trim().length<2)return;if((kind==='pin'&&credential.length!==6)||pin.length!==6||again.length!==6){setValidation(lengthText[0]);return;}if(!valid(pin)||pin!==again)return;
 const body={action,credential_type:kind,credential,new_pin:pin,target_user_id:status.moderator?.user_id,display_name:name.trim(),email:email.trim()};setBusy(true);clear();setNotice('');
 try{const {data,error}=await client.functions.invoke('studio-pin-settings',{body});if(error||!data?.ok)throw Error(data?.error||'Could not verify or save. Try again later; no PIN change has been confirmed.');
 setNotice('PIN settings saved.');if(action==='set-own'){await onSignOut();return;}setName('');setEmail('');await refresh();
 }catch(e){setNotice(e instanceof Error?e.message:'Unable to save PIN settings.');await refresh();}finally{setBusy(false);}
 };
 const input=(value:string,update:(s:string)=>void,label:string,digits:boolean)=> <label style={{display:'grid',gap:5}}>{label}<input type="password" inputMode={digits?'numeric':undefined} autoComplete="off" maxLength={digits?undefined:256} placeholder={digits?'PIN':undefined} value={value} onChange={e=>{const next=e.target.value;if(digits&&!/^\d*$/.test(next))return;if(digits&&next.length>6){setValidation(lengthText[1]);return;}setValidation('');update(next);}} required /></label>;
 return <section className="pa-card" style={{display:'grid',gap:14,padding:18,borderRadius:18,marginBlock:16}}><div><h3 style={{margin:0}}>{role==='owner'?'Moderator PIN':'Studio PIN'}</h3><p style={{marginTop:6,opacity:.8,fontSize:13}}>{role==='owner'?(status?.moderator?.pin_enabled?'Moderator PIN enabled.':'Moderator PIN not enabled.'):(status?.pin_enabled?'PIN enabled.':'PIN not enabled.')}</p></div>
 {status&&<form onSubmit={submit} style={{display:'grid',gap:12}}><p style={{fontWeight:600,margin:0}}>{role==='owner'?(status.moderator?'Reset moderator PIN':'Create moderator with PIN'):(status.pin_enabled?'Change my PIN':'Activate my PIN')}</p>
 <label>Verify identity<select value={kind} onChange={e=>{setKind(e.target.value as 'pin'|'password');setCredential('');setConfirm(false);}}>{role==='moderator'&&status.pin_enabled&&action==='set-own'&&<option value="pin">Current PIN</option>}<option value="password">Recovery password</option></select></label>
 {input(credential,setCredential,kind==='pin'?'Current PIN':'Recovery password',kind==='pin')}
 {action==='provision'&&<><label>Moderator name<input maxLength={80} required value={name} onChange={e=>setName(e.target.value)}/></label><label>Account email (optional)<input type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><small>One moderator only. If no email is entered, a technical account is created. Only the owner can reset a forgotten PIN.</small></>}
 {<>{input(pin,setPin,'New PIN',true)}{input(again,setAgain,'Confirm new PIN',true)}{pin.length===6&&!valid(pin)&&<div role="alert" className="av-error"><AlertCircle size={16}/><span>Choose a different PIN.</span></div>}{again.length===6&&again!==pin&&<div role="alert" className="av-error"><AlertCircle size={16}/><span>PINs do not match.</span></div>}</>}
 <label style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/>I confirm {action==='provision'?'creation of one comments-only moderator account':action==='set-moderator'?'resetting the selected moderator PIN':'this PIN change'}.</label>
 <button type="submit" disabled={busy||!confirm||!credential}>{busy?'Verifying…':'Save PIN settings'}</button>
 {action==='set-moderator'&&<small>PIN reset does not necessarily end existing sessions; remove moderator access if immediate revocation is needed.</small>}</form>}
 {validation&&<div role="alert" className="av-error"><AlertCircle size={16}/><span>{validation}</span></div>}{notice&&<p role="status" style={{fontSize:13,margin:0}}>{notice}</p>}</section>;
}