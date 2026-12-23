import {useCallback,useEffect,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Clock3,FileCheck2,FileText,History,LockKeyhole,RefreshCw,Save,ShieldCheck,Signature} from 'lucide-react';
import ContractSignaturePad from './ContractSignaturePad';
import StudioNavGlyph from './StudioNavGlyph';
import ModeratorContractDocument,{DEFAULT_CONTRACT_FIELDS,type ContractFields} from './ModeratorContractDocument';
import './moderator-contract-studio.css';

type Role='owner'|'moderator';
type SignatureSource='draw'|'upload'|'link'|'book';
type ContractStatus='draft'|'partially_signed'|'active'|'expired';
type ContractDraft={owner_name:string;moderator_name:string;place:string;agreement_date:string;term_type:'days'|'months'|'years'|'date';term_days?:number;term_months?:number;term_years?:number;expiry_date?:string;scope:string;conduct:string;confidentiality:string;compensation:string;termination:string;additional_terms:string};
type Signed={role:Role;signed_at:string;revision:number;png_data_url:string};
type Contract={revision:number;draft:ContractDraft;owner_signature:Signed|null;moderator_signature:Signed|null;activated_at:string|null;expires_at:string|null;remaining_seconds:number|null;status:ContractStatus;created_at?:string};
type EffectiveContract={room_id:string;revision:number;activated_at:string;expires_at:string;remaining_seconds:number;status:'active'|'expired';owner_name:string;moderator_name:string;agreement_date:string};
type State={ready:boolean;role:Role|null;room_id:string|null;contract:Contract|null;effective_contract?:EffectiveContract|null;server_now:string};
type HistoryRow={room_id:string;revision:number;owner_name:string;moderator_name:string;agreement_date:string;status:ContractStatus;created_at:string;activated_at:string|null;expires_at:string|null};
const statuses:Record<ContractStatus,string>={draft:'Draf',partially_signed:'Menunggu tanda tangan kedua',active:'Aktif',expired:'Masa berlaku berakhir'};
const toFields=(d:ContractDraft):ContractFields=>({
 owner_name:d.owner_name,moderator_name:d.moderator_name,agreement_date:d.agreement_date,place:d.place,
 duration_value:d.term_type==='years'?d.term_years||1:d.term_type==='months'?d.term_months||1:d.term_days||1,
 duration_unit:d.term_type,expiry_date:d.expiry_date||'',
 scope:d.scope,conduct:d.conduct,confidentiality:d.confidentiality,compensation:d.compensation,termination:d.termination,additional_terms:d.additional_terms
});
const toDraft=(f:ContractFields):ContractDraft=>({
 owner_name:f.owner_name.trim(),moderator_name:f.moderator_name.trim(),agreement_date:f.agreement_date,place:f.place.trim(),
 term_type:f.duration_unit,...(f.duration_unit==='date'?{expiry_date:f.expiry_date||''}:f.duration_unit==='days'?{term_days:f.duration_value}:f.duration_unit==='months'?{term_months:f.duration_value}:{term_years:f.duration_value}),
 scope:f.scope.trim(),conduct:f.conduct.trim(),confidentiality:f.confidentiality.trim(),compensation:f.compensation.trim(),termination:f.termination.trim(),additional_terms:f.additional_terms.trim()
});
const validFields=(f:ContractFields)=>Boolean(f.owner_name.trim()&&f.moderator_name.trim()&&f.place.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(f.agreement_date)&&f.scope.trim()&&f.conduct.trim()&&f.confidentiality.trim()&&f.termination.trim()&&(f.duration_unit==='date'?/^\d{4}-\d{2}-\d{2}$/.test(f.expiry_date||''):Number.isInteger(f.duration_value)&&f.duration_value>0&&f.duration_value<=(f.duration_unit==='days'?3660:f.duration_unit==='months'?120:10)));
const validPNG=(s:string|null|undefined)=>typeof s==='string'&&s.length<=275000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s);
const stamp=(s:string|null|undefined)=>s?new Date(s).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC':'—';
function remainingParts(now:number,end:number){
 let rest=Math.max(0,Math.floor((end-now)/1000));
 const days=Math.floor(rest/86400);rest%=86400;const hours=Math.floor(rest/3600);rest%=3600;const mins=Math.floor(rest/60),secs=rest%60;
 // Years/months are calendar-oriented labels; days/hours remain exact elapsed-time values.
 const start=new Date(now),finish=new Date(end);
 let months=0;
 if(end>now){months=(finish.getUTCFullYear()-start.getUTCFullYear())*12+finish.getUTCMonth()-start.getUTCMonth();const candidate=new Date(start);candidate.setUTCDate(1);candidate.setUTCMonth(candidate.getUTCMonth()+months);const maxDay=new Date(Date.UTC(candidate.getUTCFullYear(),candidate.getUTCMonth()+1,0)).getUTCDate();candidate.setUTCDate(Math.min(start.getUTCDate(),maxDay));if(candidate.getTime()>end)months--;months=Math.max(0,months);}
 return {years:Math.floor(months/12),months:months%12,days,hours,mins,secs};
}
const initial=()=>({...DEFAULT_CONTRACT_FIELDS});
export default function ModeratorContractStudio({client,expectedRole}:{client:SupabaseClient;expectedRole:Role}){
 const [data,setData]=useState<State|null>(null),[fields,setFields]=useState<ContractFields>(initial),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false),[revisionEditing,setRevisionEditing]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[signature,setSignature]=useState<string|null>(null),[source,setSource]=useState<SignatureSource|undefined>(),[consent,setConsent]=useState(false);
 const [history,setHistory]=useState<HistoryRow[]|null>(null),[archive,setArchive]=useState<Contract|null>(null),[historyLoading,setHistoryLoading]=useState(false),[,setTick]=useState(Date.now());
 const authUserRef=useRef<string|null>(null);
 const dataRef=useRef<State|null>(null),dirtyRef=useRef(false),conflictRef=useRef(false),lock=useRef(false),revisionRef=useRef(false),changes=useRef(0),run=useRef(0),alive=useRef(true),clockRef=useRef({server:Date.now(),mono:performance.now()});
 const role=data?.role,contract=data?.contract||null,ready=data?.ready===true&&role===expectedRole&&Boolean(data.room_id);
 const ownSignature=role==='owner'?contract?.owner_signature:contract?.moderator_signature;
 const signed=Boolean(contract?.owner_signature||contract?.moderator_signature);
 const canEdit=ready&&role==='owner'&&(!signed||revisionEditing);
 const apply=useCallback((next:State,preserve=false)=>{
  if(!alive.current)return;const before=dataRef.current;
  const valid=next?.ready===true&&next.role===expectedRole&&typeof next.room_id==='string';
  const sanitized:State=valid?next:{ready:false,role:null,room_id:null,contract:null,server_now:next?.server_now||new Date().toISOString()};
  const time=Date.parse(sanitized.server_now);if(Number.isFinite(time)){clockRef.current={server:time,mono:performance.now()};setTick(Date.now());}
  const roomChanged=before?.room_id!==sanitized.room_id;
  if(roomChanged){dirtyRef.current=false;conflictRef.current=false;revisionRef.current=false;setDirty(false);setRevisionEditing(false);setArchive(null);}
  if(roomChanged||before?.contract?.revision!==sanitized.contract?.revision){
   setSignature(null);setSource(undefined);setConsent(false);
  }
  dataRef.current=sanitized;setData(sanitized);
  if(!valid){dirtyRef.current=false;conflictRef.current=false;revisionRef.current=false;setDirty(false);setRevisionEditing(false);setSignature(null);setConsent(false);setFields(initial());if(expectedRole==='moderator'){setHistory(null);setArchive(null);}return;}
  if(roomChanged||(!preserve&&!dirtyRef.current&&!revisionRef.current))setFields(sanitized.contract?toFields(sanitized.contract.draft):initial());
 },[expectedRole]);
 const refresh=useCallback(async()=>{
  if(lock.current)return;
  const token=++run.current;
  try{const result=await client.rpc('moderator_contract_state');if(token!==run.current||!alive.current)return;if(result.error)throw result.error;const next=result.data as State,previous=dataRef.current;const localEdit=dirtyRef.current||revisionRef.current;apply(next,localEdit);if(localEdit&&next?.ready&&previous?.room_id===next.room_id&&previous?.contract?.revision!==next.contract?.revision){conflictRef.current=true;setError('Versi server telah berubah. Muat ulang sebelum menyimpan kembali.');}else if(!localEdit){conflictRef.current=false;setError('');}}
  catch{if(token===run.current&&alive.current){apply({ready:false,role:null,room_id:null,contract:null,server_now:new Date().toISOString()});setError('Data kesepakatan tidak dapat dimuat. Coba lagi.');}}
  finally{if(token===run.current&&alive.current)setLoading(false);}
 },[client,apply]);
 useEffect(()=>{alive.current=true;void refresh();const interval=window.setInterval(()=>{if(document.visibilityState==='visible')void refresh();},10000);
  const clock=window.setInterval(()=>setTick(Date.now()),1000);
  const focus=()=>{if(document.visibilityState==='visible')void refresh();};document.addEventListener('visibilitychange',focus);
  const {data:auth}=client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){authUserRef.current=null;run.current++;apply({ready:false,role:null,room_id:null,contract:null,server_now:new Date().toISOString()});setHistory(null);setArchive(null);}else if(event==='SIGNED_IN'||event==='INITIAL_SESSION'){const uid=session?.user.id||null;if(uid!==authUserRef.current){authUserRef.current=uid;run.current++;apply({ready:false,role:null,room_id:null,contract:null,server_now:new Date().toISOString()});setHistory(null);setArchive(null);setLoading(true);}if(uid)window.setTimeout(()=>void refresh(),0);}});
  return()=>{alive.current=false;run.current++;window.clearInterval(interval);window.clearInterval(clock);document.removeEventListener('visibilitychange',focus);auth.subscription.unsubscribe();};
 },[client,apply,refresh]);
 const edit=(next:ContractFields)=>{changes.current++;dirtyRef.current=true;setDirty(true);setFields(next);setNotice('');if(!conflictRef.current)setError('');};
 const save=useCallback(async(confirmRevision=false)=>{
  const current=dataRef.current;
  if(!current?.ready||current.role!=='owner'||!current.room_id||lock.current||conflictRef.current||!validFields(fields))return;
  if((current.contract?.owner_signature||current.contract?.moderator_signature)&&!confirmRevision)return;
  lock.current=true;setBusy(true);setError('');setNotice('');const version=changes.current;
  try{
   const result=await client.rpc('moderator_contract_save',{p_room_id:current.room_id,p_expected_revision:current.contract?.revision||0,p_draft:toDraft(fields),p_confirm_revision:confirmRevision});
   if(result.error)throw result.error;if(!alive.current)return;
   const newer=changes.current!==version;dirtyRef.current=newer;setDirty(newer);revisionRef.current=false;setRevisionEditing(false);
   const next=result.data as State;apply(next,newer);setNotice(confirmRevision&&next.contract?.revision===current.contract?.revision?'Tidak ada perubahan isi; versi yang sudah ditandatangani tetap berlaku.':'Draf tersimpan secara privat.');
  }catch(e){if(alive.current){const code=(e as {code?:string})?.code;if(code==='40001')conflictRef.current=true;setError(code==='40001'?'Versi telah berubah. Muat ulang sebelum menyimpan kembali.':code==='22023'?'Lengkapi bidang yang wajib dan periksa durasi.':'Penyimpanan gagal. Coba lagi.');}}
  finally{lock.current=false;if(alive.current)setBusy(false);}
 },[client,fields,apply]);
 useEffect(()=>{if(!dirty||revisionEditing||busy||error||archive||!canEdit||!validFields(fields))return;const delay=window.setTimeout(()=>void save(),1100);return()=>window.clearTimeout(delay);},[dirty,revisionEditing,busy,error,archive,canEdit,fields,save]);
 const reload=()=>{if(dirtyRef.current||revisionRef.current){if(!window.confirm('Buang perubahan draf yang belum tersimpan dan muat versi server?'))return;dirtyRef.current=false;conflictRef.current=false;revisionRef.current=false;setDirty(false);setRevisionEditing(false);}setArchive(null);setError('');void refresh();};
 const beginRevision=()=>{if(!contract||!ready||role!=='owner'||busy)return;if(!window.confirm('Buat revisi baru? Tanda tangan versi sebelumnya tetap menjadi riwayat, tetapi versi baru harus ditandatangani ulang oleh kedua pihak.'))return;revisionRef.current=true;setRevisionEditing(true);setFields(toFields(contract.draft));setNotice('Revisi baru belum disimpan.');setError('');setSignature(null);setConsent(false);};
 const sign=async()=>{
  const current=dataRef.current;if(!current?.ready||!current.room_id||!current.contract||current.role!==expectedRole||lock.current||dirtyRef.current||revisionRef.current||!consent||!validPNG(signature))return;
  if(current.role==='owner'?current.contract.owner_signature:current.contract.moderator_signature)return;
  if(!window.confirm('Kirim tanda tangan Anda sendiri dan persetujuan untuk versi ini? Tanda tangan yang sudah diserahkan tidak dapat diedit pada versi ini.'))return;
  lock.current=true;setBusy(true);setError('');setNotice('');
  try{const result=await client.rpc('moderator_contract_sign',{p_room_id:current.room_id,p_expected_revision:current.contract.revision,p_confirmed:true,p_signature_png:signature,p_use_existing_signature:current.role==='owner'&&source==='book'});
   if(result.error)throw result.error;if(!alive.current)return;setSignature(null);setSource(undefined);setConsent(false);apply(result.data as State);setNotice('Tanda tangan Anda telah tersimpan.');
  }catch(e){if(alive.current){const code=(e as {code?:string})?.code;setError(code==='40001'?'Versi berubah atau tanda tangan sudah tercatat. Muat ulang.':'Tanda tangan tidak dapat disimpan. Coba lagi.');}}
  finally{lock.current=false;if(alive.current)setBusy(false);}
 };
 const loadHistory=async()=>{if(expectedRole!=='owner')return;setHistoryLoading(true);setError('');try{const r=await client.rpc('moderator_contract_history',{p_limit:20});if(r.error)throw r.error;setHistory(Array.isArray(r.data)?r.data:[]);}catch{setError('Riwayat privat tidak dapat dimuat.');}finally{setHistoryLoading(false);}};
 const openHistory=async(row:HistoryRow)=>{if(expectedRole!=='owner')return;setHistoryLoading(true);try{const r=await client.rpc('moderator_contract_history_version',{p_room_id:row.room_id,p_revision:row.revision});if(r.error)throw r.error;setArchive(r.data as Contract);}catch{setError('Versi riwayat tidak tersedia.');}finally{setHistoryLoading(false);}};
 const presented=archive||(revisionEditing?null:contract),previewFields=archive?toFields(archive.draft):fields;
 const now=clockRef.current.server+performance.now()-clockRef.current.mono;
 const effective=archive?archive:(data?.effective_contract||presented);
 const expires=effective?.expires_at?Date.parse(effective.expires_at):0;
 const time=expires?remainingParts(now,expires):null;
 const previewStatus=presented?.status||(ready?'draft':null);
 const isExpired=Boolean(expires&&expires<=now);
 const presentedExpired=Boolean(presented?.expires_at&&Date.parse(presented.expires_at)<=now);
 return <section className="moderator-contract-studio" aria-label="Kesepakatan kerja sama moderator">
  <header className="contract-studio-header"><span className="contract-studio-icon"><StudioNavGlyph name="legacy-contract"/></span><div><h2>Kesepakatan kerja sama</h2><small>Dokumen privat · pemilik dan moderator aktif</small></div><div className="contract-studio-header-actions">{expectedRole==='owner'&&<button type="button" className="contract-studio-button" onClick={()=>history===null?void loadHistory():(setHistory(null),setArchive(null))} disabled={historyLoading||dirty||revisionEditing}><History size={15}/> Riwayat</button>}<button type="button" className="contract-studio-button" onClick={reload} disabled={busy}><RefreshCw size={15}/> Muat ulang</button></div></header>
  {loading?<div className="contract-studio-empty" role="status">Memeriksa akses dokumen…</div>:!ready&&!archive?<div className="contract-studio-empty"><LockKeyhole size={28}/><p>Belum ada moderator aktif. Kesepakatan tersedia setelah moderator ditetapkan.</p></div>:null}
  {history!==null&&expectedRole==='owner'&&<section className="contract-history"><h3>Riwayat versi privat</h3>{historyLoading?<p>Memuat…</p>:history.length===0?<p>Belum ada versi terdahulu.</p>:history.map(row=><button type="button" key={row.room_id+':'+row.revision} onClick={()=>void openHistory(row)}><span>{row.owner_name} · {row.moderator_name}</span><small>Versi {row.revision} · {statuses[row.status]} · {row.agreement_date}</small></button>)}</section>}
  {!loading&&!ready&&!archive&&expectedRole==='owner'&&<section className="contract-sample"><div className="contract-status-bar"><span className="contract-status-pill"><FileText size={14}/> CONTOH · hanya pratinjau</span></div><p className="contract-studio-note">Templat ini belum disimpan sebagai kesepakatan. Tidak ada moderator atau tanda tangan yang ditetapkan. Buat akun moderator terlebih dahulu untuk mengisi, menyimpan, dan menandatangani dokumen aktual.</p><ModeratorContractDocument fields={initial()} status="sample"/></section>}
  {(ready||archive)&&<>
   <div className="contract-status-bar"><span className="contract-status-pill"><ShieldCheck size={14}/>{archive?'Riwayat • ':''}{presentedExpired?'Masa berlaku berakhir':previewStatus?statuses[previewStatus]:'Draf'}{presented?' · Versi '+presented.revision:''}</span>{archive?<button className="contract-studio-button" onClick={()=>setArchive(null)}>Kembali ke versi aktif</button>:role==='owner'&&signed&&!revisionEditing?<button className="contract-studio-button" onClick={beginRevision}>Buat revisi baru</button>:null}</div>
   {effective?.activated_at&&time&&<div className="contract-countdown"><Clock3 size={20}/><div><small>{isExpired?'Masa berlaku selesai':'Sisa masa berlaku'} · versi {effective.revision} yang telah ditandatangani</small><strong>{time.years} tahun · {time.months} bulan</strong><span>{time.days} hari total · {String(time.hours).padStart(2,'0')}:{String(time.mins).padStart(2,'0')}:{String(time.secs).padStart(2,'0')}</span><small>Aktif {stamp(effective.activated_at)} · Berakhir {stamp(effective.expires_at)}. Akses moderator tidak dicabut otomatis.</small>{!archive&&effective.revision!==presented?.revision&&<small>Versi ini tetap menjadi kesepakatan terakhir yang ditandatangani kedua pihak selama revisi baru masih dalam proses.</small>}</div></div>}
   <ModeratorContractDocument fields={previewFields} editable={!archive&&canEdit} onChange={edit} ownerSignature={presented?.owner_signature?.png_data_url||null} moderatorSignature={presented?.moderator_signature?.png_data_url||null} ownerSignedAt={presented?.owner_signature?.signed_at||null} moderatorSignedAt={presented?.moderator_signature?.signed_at||null} activatedAt={presented?.activated_at||null} expiresAt={presented?.expires_at||null} status={previewStatus||'draft'} onPrint={()=>window.print()}/>
   {!archive&&canEdit&&<div className="contract-save-bar"><span>{busy?'Menyimpan…':dirty?'Perubahan belum tersimpan':contract?'Semua perubahan tersimpan':'Isi bidang kesepakatan untuk menyimpan draf.'}</span><button type="button" className="contract-studio-primary" disabled={busy||!dirty||conflictRef.current||!validFields(fields)} onClick={()=>void save(revisionEditing)}><Save size={15}/>{revisionEditing?'Simpan revisi baru':'Simpan draf'}</button></div>}
   {!archive&&ready&&contract&&!ownSignature&&!revisionEditing&&<section className="contract-own-signature"><h3><Signature size={18}/> Tanda tangan Anda ({role==='owner'?'Pemilik':'Moderator'})</h3><p>Tanda tangani hanya jika Anda sudah membaca dan menyetujui versi ini. Tidak ada tanda tangan yang diterapkan otomatis.</p><ContractSignaturePad role={role!} value={signature} onChange={(value,kind)=>{setSignature(value);setSource(kind);setConsent(false);}} disabled={busy||dirty}/><label className="contract-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} disabled={busy||dirty||!signature}/><span>Saya menandatangani versi ini sendiri dan menyetujui isi kesepakatan. Saya memahami gambar tanda tangan dan pencatatan persetujuan ini bukan layanan tanda tangan elektronik tersertifikasi.</span></label><button type="button" className="contract-studio-primary" disabled={busy||dirty||!consent||!validPNG(signature)} onClick={()=>void sign()}><FileCheck2 size={16}/> Setujui & kirim tanda tangan saya</button></section>}
   {!archive&&ownSignature&&<p className="contract-studio-note">Tanda tangan Anda sudah tercatat. Versi ini tidak dapat ditandatangani ulang.</p>}
  </>}
  {error&&<p className="contract-studio-error" role="alert">{error}</p>}{notice&&<p className="contract-studio-note" role="status">{notice}</p>}
  <p className="contract-studio-note">Dokumen ini adalah templat kesepakatan yang dapat ditinjau dan disesuaikan oleh kedua pihak; bukan penetapan keabsahan hukum atau sertifikasi tanda tangan elektronik.</p>
 </section>;
}
