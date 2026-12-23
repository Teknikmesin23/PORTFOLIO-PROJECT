import type { ReactNode } from 'react';
import { FileText, PenLine, Printer } from 'lucide-react';

export type ContractFields = {
  owner_name:string;
  moderator_name:string;
  agreement_date:string;
  place:string;
  duration_value:number;
  duration_unit:'days'|'months'|'years'|'date';
  expiry_date?:string;
  scope:string;
  conduct:string;
  confidentiality:string;
  compensation:string;
  termination:string;
  additional_terms:string;
};

/** Neutral, editable example. No party, location, date, or compensation is assumed. */
export const DEFAULT_CONTRACT_FIELDS:ContractFields = {
  owner_name:'',
  moderator_name:'',
  agreement_date:'',
  place:'',
  duration_value:1,
  duration_unit:'months',
  expiry_date:'',
  scope:'Moderator membantu meninjau dan memberikan balasan yang sesuai pada komentar publik website melalui akses moderator yang diberikan. Akses tersebut tidak mencakup pengaturan akun pemilik, pengelolaan konten website, atau hak administratif lainnya.',
  conduct:'Para pihak menjaga komunikasi yang sopan dan profesional, menghormati pengunjung, serta menghindari penyalahgunaan fasilitas dan akses website. Hal yang berada di luar lingkup moderator disampaikan kepada pemilik untuk ditinjau.',
  confidentiality:'Para pihak menjaga kerahasiaan informasi nonpublik yang diperoleh dalam pelaksanaan tugas dan tidak membagikan kredensial akun kepada pihak lain tanpa persetujuan yang sesuai.',
  compensation:'',
  termination:'Para pihak dapat membahas perubahan atau pengakhiran kerja sama. Ketentuan pemberitahuan, penyelesaian tugas, dan pencabutan akses disepakati bersama sebelum pelaksanaan.',
  additional_terms:''
};

export interface ModeratorContractDocumentProps {
  fields:ContractFields;
  ownerSignature?:string|null;
  moderatorSignature?:string|null;
  ownerSignedAt?:string|null;
  moderatorSignedAt?:string|null;
  activatedAt?:string|null;
  expiresAt?:string|null;
  status?:string|null;
  editable?:boolean;
  onChange?:(fields:ContractFields)=>void;
  /** Parent owns the print flow; provide a callback that prints only this private document. */
  onPrint?:()=>void;
}

const empty='— Belum diisi —';
const fieldClass='mt-1 min-w-0 w-full rounded-xl border border-[var(--border-line)] bg-[var(--bg-muted)]/35 px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[var(--accent)]';
const units:Record<ContractFields['duration_unit'],string>={days:'hari',months:'bulan',years:'tahun',date:'Tanggal tetap (UTC)'};
const statusLabels:Record<string,string>={
  draft:'Draf',
  sample:'Contoh tampilan · bukan kontrak tersimpan',
  pending:'Menunggu tanda tangan',
  partially_signed:'Menunggu tanda tangan kedua',
  pending_owner:'Menunggu tanda tangan pemilik',
  pending_moderator:'Menunggu tanda tangan moderator',
  awaiting_owner:'Menunggu tanda tangan pemilik',
  awaiting_moderator:'Menunggu tanda tangan moderator',
  signed:'Tanda tangan tercatat',
  accepted:'Disetujui',
  active:'Aktif',
  expired:'Kedaluwarsa',
  terminated:'Berakhir',
  revoked:'Dicabut',
  cancelled:'Dibatalkan'
};

function formatTimestamp(value?:string|null):string {
  if(!value)return 'Belum tercatat';
  const date=new Date(value);
  if(Number.isNaN(date.getTime()))return 'Belum tercatat';
  return new Intl.DateTimeFormat('id-ID',{
    dateStyle:'long',timeStyle:'short',timeZone:'UTC'
  }).format(date)+' UTC';
}
function formatCalendarDate(value:string):string {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return empty;
  const date=new Date(value+'T00:00:00Z');
  if(Number.isNaN(date.getTime()))return empty;
  return new Intl.DateTimeFormat('id-ID',{dateStyle:'long',timeZone:'UTC'}).format(date);
}
function safeSignatureImage(value?:string|null):boolean {
  return Boolean(value&&value.length<=2_000_000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value));
}
function present(value:string):string {return value.trim()||empty;}

function SignatureBlock({role,name,signature,signedAt}:{role:string;name:string;signature?:string|null;signedAt?:string|null}){
  const image=safeSignatureImage(signature);
  // Only a signature supplied by the parent/backend is represented; draft party names are not signatures.
  return <section className="min-w-0 rounded-xl border border-slate-200 p-4 text-center print:break-inside-avoid" aria-label={role}>
    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{role}</p>
    <div className="mt-2 flex h-24 items-center justify-center">
      {image?<img src={signature!} alt={'Tanda tangan '+role} className="max-h-24 max-w-full object-contain"/>:<span className="text-xs italic text-slate-400">Belum ditandatangani</span>}
    </div>
    <div className="mx-auto w-full max-w-52 border-t border-slate-300 pt-2"><p className="break-words text-sm font-semibold">{present(name)}</p></div>
    <p className="mt-2 text-[10px] leading-relaxed text-slate-500">{signedAt?'Tercatat: '+formatTimestamp(signedAt):'Waktu tanda tangan belum tercatat'}</p>
  </section>;
}

export default function ModeratorContractDocument({
 fields,ownerSignature=null,moderatorSignature=null,ownerSignedAt=null,moderatorSignedAt=null,activatedAt=null,expiresAt=null,status='draft',editable=false,onChange,onPrint
}:ModeratorContractDocumentProps){
 const edit=editable&&typeof onChange==='function';
 const set=<K extends keyof ContractFields>(key:K,value:ContractFields[K])=>onChange?.({...fields,[key]:value});
 const changeText=(key:'owner_name'|'moderator_name'|'agreement_date'|'place'|'scope'|'conduct'|'confidentiality'|'compensation'|'termination'|'additional_terms',value:string)=>set(key,value);
 const line=(label:string,key:'owner_name'|'moderator_name'|'agreement_date'|'place',type:'text'|'date'='text')=><label className="block text-xs font-semibold">{label}<input className={fieldClass} type={type} value={fields[key]} onChange={e=>changeText(key,e.target.value)} maxLength={type==='text'?160:undefined} autoComplete="off"/></label>;
 const paragraph=(label:string,key:'scope'|'conduct'|'confidentiality'|'compensation'|'termination'|'additional_terms',optional=false)=><label className="block text-xs font-semibold">{label}{optional&&<span className="font-normal text-[var(--text-muted)]"> (opsional)</span>}<textarea className={fieldClass+' resize-y'} value={fields[key]} rows={key==='scope'?4:3} onChange={e=>changeText(key,e.target.value)} maxLength={4000} placeholder={optional?'Kosongkan bila belum ditentukan.':undefined}/></label>;
 const clause=(number:number,title:string,body:ReactNode)=>(
   <section className="pt-4 print:break-inside-avoid">
     <h3 className="font-serif text-[13px] font-bold text-slate-900 sm:text-[15px]">Pasal {number}. {title}</h3>
     <div className="mt-1.5 whitespace-pre-wrap break-words text-[12px] leading-[1.75] text-slate-700 sm:text-[13px]">{body}</div>
   </section>
 );
 const duration=fields.duration_unit==='date'?(fields.expiry_date?'Hingga akhir hari UTC, '+formatCalendarDate(fields.expiry_date):empty):Number.isSafeInteger(fields.duration_value)&&fields.duration_value>0?String(fields.duration_value)+' '+(units[fields.duration_unit]??'') : empty;
 const statusText=statusLabels[status??'draft']??'Status tercatat: '+String(status).slice(0,80);
 return <div className="space-y-4" data-testid="moderator-contract-document">
   {edit&&<section className="liquid-glass-card space-y-4 rounded-[18px] border border-[var(--border-line)] p-4 sm:p-5 print:hidden" aria-label="Pengaturan draf kesepakatan">
     <div className="flex items-center gap-2"><PenLine size={17} aria-hidden="true" className="text-[var(--accent)]"/><h3 className="text-sm font-bold">Isi draf kesepakatan</h3></div>
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">Isi dan tinjau ketentuan ini bersama moderator sebelum proses tanda tangan. Ketentuan contoh dapat diubah; nama, tanggal, tempat, dan kompensasi tidak diisi otomatis.</p>
     <div className="grid gap-3 sm:grid-cols-2">
       {line('Nama pemilik','owner_name')}{line('Nama moderator','moderator_name')}{line('Tanggal kesepakatan','agreement_date','date')}{line('Tempat','place')}
     </div>
     <div className="grid grid-cols-2 gap-3">
       {fields.duration_unit==='date'?<label className="block text-xs font-semibold">Tanggal akhir kerja sama (akhir hari UTC)<input className={fieldClass} type="date" value={fields.expiry_date||''} onChange={e=>set('expiry_date',e.target.value)}/><span className="mt-1 block text-[11px] font-normal text-[var(--text-muted)]">Berakhir pada 00.00 UTC hari berikutnya.</span></label>:<label className="block text-xs font-semibold">Durasi kerja sama<input className={fieldClass} type="number" min={1} max={3650} step={1} value={fields.duration_value} onChange={e=>{const value=Number(e.target.value);if(Number.isSafeInteger(value)&&value>=1&&value<=3650)set('duration_value',value);}}/></label>}
       <label className="block text-xs font-semibold">Satuan durasi<select className={fieldClass} value={fields.duration_unit} onChange={e=>set('duration_unit',e.target.value as ContractFields['duration_unit'])}>{Object.entries(units).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     </div>
     {paragraph('Ruang lingkup','scope')}{paragraph('Tata tertib dan perilaku','conduct')}{paragraph('Kerahasiaan','confidentiality')}{paragraph('Kompensasi','compensation',true)}{paragraph('Pengakhiran kerja sama','termination')}{paragraph('Ketentuan tambahan','additional_terms',true)}
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">Pengosongan kompensasi berarti belum dicantumkan, bukan persetujuan bahwa kerja sama tanpa imbalan. Draf ini bukan penetapan keabsahan atau jaminan keberlakuan hukum.</p>
   </section>}
   <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
     <h3 className="flex items-center gap-2 text-sm font-bold"><FileText size={17} aria-hidden="true" className="text-[var(--accent)]"/>Pratinjau dokumen</h3>
     {onPrint&&<button type="button" onClick={onPrint} className="liquid-glass-pill-btn inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"><Printer size={15} aria-hidden="true"/>Cetak dokumen</button>}
   </div>
   <article id="moderator-contract-print" className="moderator-contract-document mx-auto w-full max-w-[850px] overflow-hidden rounded-[22px] border border-slate-200 bg-white text-slate-900 shadow-xl print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none" aria-label="Kesepakatan Kerja Sama Moderator Website">
     <div className="border-t-[5px] border-[#25374a] px-5 py-6 sm:px-10 sm:py-9">
       <header className="border-b border-slate-300 pb-5 text-center print:break-inside-avoid">
         <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-slate-500">Dokumen pribadi · Moderator website</p>
         <h2 className="mt-3 font-serif text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-[28px]">Kesepakatan Kerja Sama Moderator Website</h2>
         <div className="mx-auto mt-3 h-px w-20 bg-slate-400"/>
         <p className="mt-3 inline-flex rounded-full border border-slate-300 px-3 py-1 text-[11px] font-semibold text-slate-600">{statusText}</p>
       </header>
       <div className="mt-5 grid gap-2 text-[11px] sm:grid-cols-2 sm:text-xs print:break-inside-avoid">
         <div className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Tanggal kesepakatan</p><p className="mt-1 font-semibold">{formatCalendarDate(fields.agreement_date)}</p></div>
         <div className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Tempat</p><p className="mt-1 break-words font-semibold">{present(fields.place)}</p></div>
       </div>
       <div className="mt-5 space-y-2 text-[12px] leading-relaxed text-slate-700 sm:text-[13px] print:break-inside-avoid">
         <p>Dokumen ini memuat ketentuan kerja sama yang ditinjau oleh para pihak berikut:</p>
         <div className="grid gap-2 sm:grid-cols-2">
           <div className="rounded-lg border border-slate-200 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Pihak Pertama · Pemilik</p><p className="mt-1 break-words font-semibold text-slate-900">{present(fields.owner_name)}</p></div>
           <div className="rounded-lg border border-slate-200 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Pihak Kedua · Moderator</p><p className="mt-1 break-words font-semibold text-slate-900">{present(fields.moderator_name)}</p></div>
         </div>
       </div>
       {clause(1,'Ruang lingkup kerja sama',present(fields.scope))}
       {clause(2,'Jangka waktu',<span>Durasi yang dicantumkan: <strong>{duration}</strong>. Waktu aktivasi dan akhir akses ditampilkan sesuai catatan sistem, jika tersedia.</span>)}
       {clause(3,'Tata tertib dan perilaku',present(fields.conduct))}
       {clause(4,'Kerahasiaan',present(fields.confidentiality))}
       {clause(5,'Kompensasi',fields.compensation.trim()||'Belum dicantumkan. Tidak ada asumsi mengenai ada atau tidaknya imbalan.')}
       {clause(6,'Pengakhiran kerja sama',present(fields.termination))}
       {clause(7,'Ketentuan tambahan',fields.additional_terms.trim()||'Tidak ada ketentuan tambahan yang dicantumkan.')}
       <section className="mt-6 border-t border-slate-300 pt-4 print:break-inside-avoid">
         <h3 className="font-serif text-sm font-bold">Catatan status akses</h3>
         <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
           <div className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Aktivasi tercatat</p><p className="mt-1 font-semibold">{formatTimestamp(activatedAt)}</p></div>
           <div className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Berakhir tercatat</p><p className="mt-1 font-semibold">{formatTimestamp(expiresAt)}</p></div>
         </div>
       </section>
       <section className="mt-6 border-t border-slate-300 pt-4 print:break-inside-avoid">
         <h3 className="font-serif text-sm font-bold">Tanda tangan para pihak</h3>
         <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Tanda tangan dan waktu pencatatan hanya ditampilkan jika telah diberikan kepada sistem.</p>
         <div className="mt-4 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
           <SignatureBlock role="Pihak Pertama · Pemilik" name={fields.owner_name} signature={ownerSignature} signedAt={ownerSignedAt}/>
           <SignatureBlock role="Pihak Kedua · Moderator" name={fields.moderator_name} signature={moderatorSignature} signedAt={moderatorSignedAt}/>
         </div>
       </section>
       <footer className="mt-6 border-t border-slate-200 pt-3 text-[10px] leading-relaxed text-slate-500 print:break-inside-avoid">
         Dokumen pribadi sesuai isian para pihak dan catatan status sistem. Pratinjau ini tidak menyatakan sertifikasi tanda tangan ataupun menjamin keabsahan hukum.
       </footer>
     </div>
   </article>
 </div>;
}
