import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileCheck2, Loader2, LockKeyhole, ShieldCheck } from 'lucide-react';
import ContractSignaturePad from './ContractSignaturePad';
import ModeratorContractDocument, { type ContractFields } from './ModeratorContractDocument';
import './moderator-invite.css';

type Candidate = {full_name:string;display_name:string;domicile:string};
type Invite = {id:string;document_number:string;revision:number;draft:Record<string,unknown>;status:string};
const EMPTY:Candidate = {full_name:'',display_name:'',domicile:''};
const VALID_TOKEN=/^[a-f0-9]{64}$/;
const VALID_PNG=/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/;
const invalidMessage='Tautan undangan tidak dapat digunakan. Tautan mungkin telah digunakan, kedaluwarsa, atau tidak valid. Hubungi pemilik untuk undangan baru.';
const txt=(d:Record<string,unknown>,key:string):string=>typeof d[key]==='string'?d[key] as string:'';
const valid=(c:Candidate)=>{
  const fields=[{value:c.full_name,max:160},{value:c.display_name,max:80},{value:c.domicile,max:300}];
  return fields.every(({value,max})=>value.trim().length>0&&Array.from(value.trim()).length<=max&&!/[\x00-\x1f\x7f]/.test(value))&&!/^(admin|owner|moderator|developer project)$/i.test(c.display_name.trim());
};
function contractFields(d:Record<string,unknown>,candidate:Candidate):ContractFields {
  const term=d.term_type;
  if(term!=='days'&&term!=='months'&&term!=='years'&&term!=='date') throw new Error('invalid');
  const raw=term==='days'?d.term_days:term==='months'?d.term_months:d.term_years;
  const duration=term==='date'?1:Number(raw);
  const expiry=txt(d,'expiry_date');
  if(!Number.isInteger(duration)||duration<1||(term==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(expiry))) throw new Error('invalid');
  return {
    owner_name:txt(d,'owner_name'),owner_display_name:txt(d,'owner_display_name'),owner_domicile:txt(d,'owner_domicile'),
    moderator_name:candidate.full_name,moderator_display_name:candidate.display_name,moderator_domicile:candidate.domicile,
    agreement_date:txt(d,'agreement_date'),place:txt(d,'place'),duration_value:duration,duration_unit:term,expiry_date:expiry,
    purpose:txt(d,'purpose'),scope:txt(d,'scope'),rights_obligations:txt(d,'rights_obligations'),conduct:txt(d,'conduct'),
    confidentiality:txt(d,'confidentiality'),compensation:txt(d,'compensation'),termination:txt(d,'termination'),closing:txt(d,'closing'),additional_terms:txt(d,'additional_terms')
  };
}
function isInvite(raw:unknown):raw is Invite {
  if(!raw||typeof raw!=='object')return false;
  const d=raw as Invite;
  if(typeof d.id!=='string'||typeof d.document_number!=='string'||!d.document_number||!Number.isInteger(d.revision)||d.revision<1||d.status!=='awaiting_candidate'||!d.draft||typeof d.draft!=='object')return false;
  try {const fields=contractFields(d.draft,EMPTY);return Boolean(fields.owner_name&&fields.agreement_date&&fields.place&&fields.scope&&fields.conduct&&fields.confidentiality&&fields.termination);}catch{return false;}
}
async function rpc(name:'moderator_onboarding_candidate_state'|'moderator_onboarding_candidate_submit',body:Record<string,unknown>,signal:AbortSignal) {
  const url=String(import.meta.env.VITE_SUPABASE_URL??'').trim().replace(/\/+$/,'');
  const key=String(import.meta.env.VITE_SUPABASE_ANON_KEY??'').trim();
  if(!url||!key||new URL(url).protocol!=='https:')throw new Error('unavailable');
  const response=await fetch(url+'/rest/v1/rpc/'+name,{
    method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal
  });
  if(!response.ok)throw new Error('unavailable');
  return response.json() as Promise<unknown>;
}

export default function ModeratorInvitePage({ takeToken }: {takeToken:()=>string|null}) {
  const tokenRef=useRef<string|null>(null), operation=useRef<AbortController|null>(null), mounted=useRef(true), locked=useRef(false);
  const [status,setStatus]=useState<'loading'|'ready'|'invalid'|'complete'>('loading');
  const [invite,setInvite]=useState<Invite|null>(null),[candidate,setCandidate]=useState<Candidate>(EMPTY),[signature,setSignature]=useState<string|null>(null),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    mounted.current=true;
    const captured=takeToken();tokenRef.current=captured;
    if(!captured||!VALID_TOKEN.test(captured)){setStatus('invalid');return;}
    const controller=new AbortController();operation.current=controller;
    void (async()=>{
      try{
        const result=await rpc('moderator_onboarding_candidate_state',{p_token:captured},controller.signal);
        if(!mounted.current||controller.signal.aborted)return;
        if(!isInvite(result)){tokenRef.current=null;setStatus('invalid');return;}
        setInvite(result);setStatus('ready');
      }catch{if(mounted.current&&!controller.signal.aborted){tokenRef.current=null;setStatus('invalid');}}
      finally{if(operation.current===controller)operation.current=null;}
    })();
    return()=>{mounted.current=false;controller.abort();operation.current?.abort();operation.current=null;tokenRef.current=null;};
  },[takeToken]);
  // Handle restored back-forward cache: sensitive working drafts are never restored from a suspended page.
  useEffect(()=>{
    const clear=()=>{tokenRef.current=null;operation.current?.abort();setCandidate(EMPTY);setSignature(null);setConsent(false);setInvite(null);setError('');setStatus('invalid');};
    const onPageShow=(event:PageTransitionEvent)=>{if(event.persisted)clear();};
    window.addEventListener('pagehide',clear);window.addEventListener('pageshow',onPageShow);
    return()=>{window.removeEventListener('pagehide',clear);window.removeEventListener('pageshow',onPageShow);};
  },[]);
  const update=(key:keyof Candidate,value:string)=>{setCandidate(c=>({...c,[key]:value}));setConsent(false);setError('');};
  const canSubmit=Boolean(status==='ready'&&invite&&tokenRef.current&&!busy&&valid(candidate)&&signature&&signature.length<=200000&&VALID_PNG.test(signature)&&consent);
  const submit=async()=>{
    const captured=tokenRef.current;
    if(!canSubmit||!captured||!invite||!signature||locked.current)return;
    locked.current=true;setBusy(true);setError('');
    const controller=new AbortController();operation.current=controller;
    const submitted={full_name:candidate.full_name.trim(),display_name:candidate.display_name.trim(),domicile:candidate.domicile.trim()};
    try{
      const result=await rpc('moderator_onboarding_candidate_submit',{p_token:captured,p_expected_revision:invite.revision,p_candidate:submitted,p_confirmed:true,p_signature_png:signature},controller.signal);
      if(!mounted.current||controller.signal.aborted)return;
      if(!result||typeof result!=='object'||!(result as {candidate_signature?:unknown}).candidate_signature)throw new Error('unavailable');
      tokenRef.current=null;setCandidate(EMPTY);setSignature(null);setConsent(false);setInvite(null);setStatus('complete');
    }catch{
      if(mounted.current&&!controller.signal.aborted){
        // A response may have been lost after the server recorded consent. Never silently resubmit.
        setError('Pengiriman belum dapat dikonfirmasi. Hubungi pemilik untuk memeriksa status undangan sebelum mencoba lagi.');
        tokenRef.current=null;setCandidate(EMPTY);setSignature(null);setConsent(false);setInvite(null);setStatus('invalid');
      }
    }finally{locked.current=false;if(operation.current===controller)operation.current=null;if(mounted.current)setBusy(false);}
  };
  return <main className="moderator-invite-shell" data-testid="moderator-invite-page">
    <header className="moderator-invite-brand"><span><ShieldCheck size={27} aria-hidden="true"/></span><div><p>PRIVATE · DAFFA ZAIN</p><h1>Undangan Moderator</h1></div></header>
    {status==='loading'&&<section className="moderator-invite-card moderator-invite-center" role="status"><Loader2 className="animate-spin" size={30}/><h2>Memeriksa undangan…</h2><p>Mohon tunggu.</p></section>}
    {status==='invalid'&&<section className="moderator-invite-card moderator-invite-center" role="alert"><LockKeyhole size={32}/><h2>Undangan tidak tersedia</h2><p>{error||invalidMessage}</p><small>Jangan bagikan tautan undangan privat kepada orang lain.</small></section>}
    {status==='complete'&&<section className="moderator-invite-card moderator-invite-center" role="status"><CheckCircle2 size={38}/><h2>Tanda tangan Anda telah diterima</h2><p>Kesepakatan telah dikirim untuk ditinjau dan diselesaikan oleh pemilik. Belum ada akun atau akses moderator yang diaktifkan.</p><small>Anda dapat menutup halaman ini.</small></section>}
    {status==='ready'&&invite&&<div className="moderator-invite-workspace">
      <section className="moderator-invite-card"><div className="moderator-invite-heading"><h2>Identitas calon moderator</h2><span>Pribadi · sekali pakai</span></div><p>Lengkapi identitas Anda sendiri, baca seluruh dokumen, kemudian tandatangani hanya jika Anda menyetujui isinya. Data dan tanda tangan disampaikan kepada pemilik melalui undangan privat ini.</p>
        <div className="moderator-invite-fields">
          <label>Nama lengkap<input type="text" autoComplete="off" maxLength={160} value={candidate.full_name} disabled={busy} onChange={e=>update('full_name',e.target.value)} required/></label>
          <label>Nama tampilan<input type="text" autoComplete="off" maxLength={80} value={candidate.display_name} disabled={busy} onChange={e=>update('display_name',e.target.value)} required/></label>
          <label className="moderator-invite-wide">Domisili<input type="text" autoComplete="off" maxLength={300} value={candidate.domicile} disabled={busy} onChange={e=>update('domicile',e.target.value)} required/></label>
        </div>
        {!valid(candidate)&&<small>Semua kolom wajib diisi. Nama tampilan tidak boleh menggunakan nama khusus Admin, Owner, Moderator, atau Developer Project.</small>}
      </section>
      <section className="moderator-invite-card"><div className="moderator-invite-heading"><h2>Kesepakatan kerja sama</h2><span>{invite.document_number} · Versi {invite.revision}</span></div><p>Pastikan nama, domisili, dan setiap ketentuan sudah benar. Tanda tangan pemilik belum diterapkan.</p>
        <ModeratorContractDocument fields={contractFields(invite.draft,candidate)} documentNumber={invite.document_number} candidate={candidate} status="awaiting_moderator" />
      </section>
      <section className="moderator-invite-card"><div className="moderator-invite-heading"><h2>Tanda tangan dan persetujuan</h2><FileCheck2 size={22}/></div>
        <ContractSignaturePad role="moderator" value={signature} onChange={value=>{setSignature(value);setConsent(false);}} disabled={busy}/>
        <label className="moderator-invite-consent"><input type="checkbox" checked={consent} disabled={busy||!valid(candidate)||!signature} onChange={e=>setConsent(e.target.checked)}/><span>Saya telah membaca seluruh dokumen versi {invite.revision}, mengisi identitas saya secara benar dan menandatangani sendiri secara sadar. Saya memahami bahwa persetujuan ini direkam secara elektronik, bukan layanan tanda tangan elektronik tersertifikasi.</span></label>
        <button type="button" className="moderator-invite-primary" disabled={!canSubmit} onClick={()=>void submit()}>{busy?<Loader2 className="animate-spin" size={18}/>:<FileCheck2 size={18}/>} {busy?'Mengirim…':'Setujui dan kirim tanda tangan saya'}</button>
        <small>Pengiriman hanya dapat dilakukan sekali. Akses moderator baru diberikan setelah pemilik menyelesaikan proses persetujuan.</small>
      </section>
    </div>}
  </main>;
}
