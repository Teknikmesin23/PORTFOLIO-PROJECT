import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import { FileText, PenLine, Printer, Download } from 'lucide-react';

export type ContractFields = {
  owner_name:string;
  owner_display_name?:string;
  owner_domicile?:string;
  moderator_display_name?:string;
  moderator_domicile?:string;
  purpose?:string;
  rights_obligations?:string;
  closing?:string;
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

/** Approved neutral template. Party two, actual signing date, place, and compensation remain unset. */
export const DEFAULT_CONTRACT_FIELDS:ContractFields = {
  owner_name:'Ananda Nur Daffa Zain',
  owner_display_name:'Developer Project (@daffazain)',
  owner_domicile:'Bantarsari, Cilacap, Jawa Tengah 53258',
  moderator_name:'',
  moderator_display_name:'',
  moderator_domicile:'',
  agreement_date:'',
  place:'',
  duration_value:1,
  duration_unit:'months',
  expiry_date:'',
  purpose:'Pemilik menunjuk calon moderator untuk menjaga ketertiban interaksi dan kenyamanan pengunjung. Akun dibuat setelah perjanjian disahkan kedua pihak.',
  scope:'Moderator berwenang meninjau dan membalas komentar publik serta berkoordinasi melalui ruang privat. Pengelolaan konten dan wewenang administratif tetap pada pemilik.',
  rights_obligations:'Pemilik menyediakan akses, arahan, dan evaluasi. Moderator menjaga etika komunikasi, menghormati pengunjung, serta melaporkan persoalan di luar kewenangannya.',
  conduct:'Pemilik menyediakan akses, arahan, dan evaluasi. Moderator menjaga etika komunikasi, menghormati pengunjung, serta melaporkan persoalan di luar kewenangannya.',
  confidentiality:'Moderator menjaga kerahasiaan kredensial, informasi internal, dan percakapan privat serta dilarang mengalihkan atau menyalahgunakan akses.',
  compensation:'',
  termination:'Kerja sama berakhir setelah masa berlaku selesai, atas kesepakatan, atau karena pelanggaran. Kewajiban yang masih berlaku diselesaikan dan akses moderator disesuaikan.',
  closing:'Perjanjian dibuat secara sukarela. Kedua pihak telah membaca, memahami, dan menyetujui seluruh ketentuannya. Perubahan memerlukan persetujuan kembali.',
  additional_terms:''
};

export interface ContractCandidate {full_name:string;display_name?:string|null;domicile?:string|null}
export interface ModeratorContractDocumentProps {
  fields:ContractFields;
  documentNumber?:string|null;
  candidate?:ContractCandidate|null;
  ownerSignature?:string|null;
  moderatorSignature?:string|null;
  ownerSignedAt?:string|null;
  moderatorSignedAt?:string|null;
  activatedAt?:string|null;
  expiresAt?:string|null;
  status?:string|null;
  editable?:boolean;
  onChange?:(fields:ContractFields)=>void;
  /** Backward-compatible caller option; the private print button uses its isolated document frame. */
  onPrint?:()=>void;
}

const empty='— Belum diisi —';
const logoUrl='https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png';
const extensionTerms='Perpanjangan atau perubahan masa berlaku hanya dapat dilakukan atas kesepakatan kedua pihak.';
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
  return <section className="contract-formal-signature" aria-label={role}>
    <p>{role}</p>
    <div className="contract-formal-signature-space">
      {image?<img src={signature!} alt={'Tanda tangan '+role}/>:<span>Belum ditandatangani</span>}
    </div>
    <p><strong><u>{present(name)}</u></strong></p>
    {signedAt&&<small>Tercatat: {formatTimestamp(signedAt)}</small>}
  </section>;
}
function DetailRows({rows}:{rows:[string,ReactNode][]}){
 return <table className="contract-formal-details"><tbody>{rows.map(([label,value])=><tr key={label}><th scope="row">{label}</th><td className="contract-formal-colon">:</td><td>{value}</td></tr>)}</tbody></table>;
}
const FORMAL_PAPER_CSS=`
.contract-paper-set{width:210mm;max-width:none;margin:0 auto;background:transparent;color:#161616;box-sizing:border-box;font-family:'Times New Roman',Times,serif;font-size:12pt;line-height:1.5;}
.contract-paper-set *{box-sizing:border-box}
.contract-paper{position:relative;width:210mm;min-height:297mm;padding:30mm;background:#fff;display:flex;flex-direction:column;margin:0 auto 14px;box-shadow:0 8px 30px #0002;overflow-wrap:break-word}
.contract-paper h2,.contract-paper h3,.contract-paper h4{font-family:'Times New Roman',Times,serif;font-size:14pt;line-height:1.25;font-weight:bold;margin:0;text-align:center;color:#161616}
.contract-paper p{margin:0 0 6pt;text-align:justify;white-space:pre-wrap}
.contract-paper-header{display:grid;grid-template-columns:22mm 1fr;align-items:center;gap:6mm;padding-bottom:0;margin-bottom:2mm}
.contract-paper-header img{width:22mm;height:22mm;object-fit:contain;display:block}
.contract-paper-header p{text-align:center;margin:0;font-size:11pt;line-height:1.3}
.contract-paper-header h2{margin-bottom:2mm;font-size:12pt}
.contract-paper-title{margin:2mm 0 4mm;text-align:center;border-bottom:4px double #161616;padding-bottom:2mm}
.contract-paper-title h2{line-height:1.3}
.contract-paper-title p{text-align:center;margin-top:2mm}
.contract-paper-section{margin-top:4mm}
.contract-paper-section h3{margin-bottom:3mm;font-size:12pt}
.contract-paper .contract-legacy-heading{text-align:left;font-size:12pt}.contract-legacy-body{white-space:pre-wrap;text-align:justify;font-size:12pt;line-height:1.5}
.contract-paper-section h3 span{display:block}
.contract-formal-details{border-collapse:collapse;width:100%;margin:0 0 3mm;font:inherit}
.contract-formal-details th,.contract-formal-details td{padding:0;vertical-align:top;text-align:left;border:0;background:transparent;color:inherit;font:inherit}
.contract-formal-details th{width:35mm;padding-right:3mm}
.contract-formal-details .contract-formal-colon{width:4mm}
.contract-formal-details td:last-child{white-space:pre-wrap;overflow-wrap:anywhere}
.contract-formal-list{padding-left:6mm;list-style:decimal;margin:0}
.contract-formal-list li{padding-left:1mm;text-align:justify;white-space:pre-wrap;margin-bottom:2mm}
.contract-formal-list li p{margin:0}
.contract-formal-signatures{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:4mm;break-inside:avoid}
.contract-formal-signature{text-align:center;min-width:0}
.contract-formal-signature p{text-align:center;white-space:normal;margin:0}
.contract-formal-signature-space{height:30mm;display:flex;align-items:center;justify-content:center}
.contract-formal-signature-space img{max-height:27mm;max-width:100%;object-fit:contain}
.contract-formal-signature-space span{color:#777;font-size:9pt;font-style:italic}
.contract-formal-signature small{font-size:9pt;display:block;line-height:1.25}
.contract-page-number{text-align:center!important;color:#555;font-size:10pt;margin-top:auto!important;padding-top:4mm}
.contract-paper-viewport{overflow-x:auto;max-width:100%;padding:2px 0;scrollbar-width:thin}
@page moderator-contract {size:A4;margin:30mm}
@media print{
 .contract-paper-set{width:150mm!important;max-width:none!important;background:white!important;margin:0!important;zoom:1!important}
 .contract-paper{display:block;page:moderator-contract;width:150mm;min-height:236.5mm;padding:0;margin:0;border:0;box-shadow:none;break-after:page}
 .contract-paper:last-child{break-after:auto}
 .contract-paper-header,.contract-formal-details,.contract-formal-signatures{break-inside:avoid}
 .contract-paper-section h3{break-after:avoid}
 .contract-formal-list li{orphans:2;widows:2}
 .contract-paper-viewport{overflow:visible!important}
 body:has(#moderator-contract-print) *{visibility:hidden!important}
 body:has(#moderator-contract-print) #moderator-contract-print,body:has(#moderator-contract-print) #moderator-contract-print *{visibility:visible!important}
 body:has(#moderator-contract-print) #moderator-contract-print.contract-paper-set{position:absolute!important;inset:0 auto auto 0!important;width:150mm!important;max-width:none!important;border:0!important;box-shadow:none!important}
}
`;
function printPrivateDocument(node:HTMLElement|null){
 if(!node||typeof document==='undefined')return;
 const frame=document.createElement('iframe');frame.title='Cetak dokumen kesepakatan pribadi';
 frame.setAttribute('aria-hidden','true');
 frame.style.cssText='position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;opacity:0;pointer-events:none';
 document.body.appendChild(frame);
 try{
   const doc=frame.contentDocument,win=frame.contentWindow;
   if(!doc||!win){frame.remove();return;}
   const style=doc.createElement('style');style.textContent='body{margin:0;background:white;}'+FORMAL_PAPER_CSS;
   doc.head.appendChild(style);doc.title='Perjanjian Kerja Sama Moderator';
   const copy=doc.importNode(node,true);copy.removeAttribute('style');doc.body.replaceChildren(copy);
   let done=false;
   const remove=()=>{if(!done){done=true;frame.remove();}};
   win.addEventListener('afterprint',remove,{once:true});
   const ready=Array.from(doc.images).map(img=>img.complete?Promise.resolve():new Promise<void>(resolve=>{img.addEventListener('load',()=>resolve(),{once:true});img.addEventListener('error',()=>resolve(),{once:true});}));
   void Promise.race([Promise.all(ready),new Promise(resolve=>window.setTimeout(resolve,3000))]).then(()=>{if(done)return;try{win.focus();win.print();}catch{remove();}}); 
   window.setTimeout(remove,300000);
 }catch{frame.remove();}
}
export default function ModeratorContractDocument({
 fields,documentNumber=null,candidate,ownerSignature=null,moderatorSignature=null,ownerSignedAt=null,moderatorSignedAt=null,activatedAt=null,expiresAt=null,status='draft',editable=false,onChange
}:ModeratorContractDocumentProps){
 const viewport=useRef<HTMLDivElement>(null),paper=useRef<HTMLElement>(null);
 const [pdfBusy,setPdfBusy]=useState(false),[pdfError,setPdfError]=useState('');
 const exportPdf=async()=>{if(!paper.current||pdfBusy)return;setPdfBusy(true);setPdfError('');try{const {downloadModeratorContractPdf}=await import('./moderatorContractPdf');await downloadModeratorContractPdf(paper.current,documentNumber);}catch{setPdfError('PDF dua halaman tidak dapat dibuat tanpa risiko pemotongan atau karakter yang tidak didukung. Gunakan Cetak / Simpan PDF agar semua isi tetap utuh.');}finally{setPdfBusy(false);}};
 const [fit,setFit]=useState(true),[zoom,setZoom]=useState(1),[availableWidth,setAvailableWidth]=useState(794);
 useEffect(()=>{const el=viewport.current;if(!el)return;const update=()=>setAvailableWidth(el.clientWidth||794);update();const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(update);observer?.observe(el);return()=>observer?.disconnect();},[]);
 const scale=fit?Math.min(1,availableWidth/(210*96/25.4)):zoom;
 const modern=typeof fields.purpose==='string'||typeof fields.rights_obligations==='string'||typeof fields.closing==='string';
 const onboarding=candidate!==undefined;
 const moderatorName=onboarding?(candidate?.full_name||''):fields.moderator_name;
 const fullySigned=safeSignatureImage(ownerSignature)&&safeSignatureImage(moderatorSignature)&&Boolean(ownerSignedAt&&moderatorSignedAt);
 const edit=editable&&typeof onChange==='function';
 const set=<K extends keyof ContractFields>(key:K,value:ContractFields[K])=>onChange?.({...fields,[key]:value});
 const changeText=(key:'owner_name'|'moderator_name'|'agreement_date'|'place'|'scope'|'conduct'|'confidentiality'|'compensation'|'termination'|'additional_terms'|'owner_display_name'|'owner_domicile'|'moderator_display_name'|'moderator_domicile'|'purpose'|'rights_obligations'|'closing',value:string)=>{if(key==='rights_obligations'&&modern&&(!fields.conduct.trim()||fields.conduct.trim()===fields.rights_obligations?.trim()))onChange?.({...fields,rights_obligations:value,conduct:value});else set(key,value);};
 const line=(label:string,key:'owner_name'|'moderator_name'|'agreement_date'|'place'|'owner_display_name'|'owner_domicile'|'moderator_display_name'|'moderator_domicile',type:'text'|'date'='text')=><label className="block text-xs font-semibold">{label}<input className={fieldClass} type={type} value={fields[key]??''} onChange={e=>changeText(key,e.target.value)} maxLength={type==='text'?160:undefined} autoComplete="off"/></label>;
 const paragraph=(label:string,key:'scope'|'conduct'|'confidentiality'|'compensation'|'termination'|'additional_terms'|'purpose'|'rights_obligations'|'closing',optional=false)=><label className="block text-xs font-semibold">{label}{optional&&<span className="font-normal text-[var(--text-muted)]"> (opsional)</span>}<textarea className={fieldClass+' resize-y'} value={fields[key]??''} rows={key==='scope'?4:3} onChange={e=>changeText(key,e.target.value)} maxLength={4000} placeholder={optional?'Kosongkan bila belum ditentukan.':undefined}/></label>;
 const clause=(number:number,title:string,body:ReactNode)=>(
   <section className="pt-4 print:break-inside-avoid">
     <h3 className="contract-legacy-heading">Pasal {number}. {title}</h3>
     <div className="contract-legacy-body">{body}</div>
   </section>
 );
 const duration=fields.duration_unit==='date'?(fields.expiry_date?'Hingga akhir hari UTC, '+formatCalendarDate(fields.expiry_date):empty):Number.isSafeInteger(fields.duration_value)&&fields.duration_value>0?String(fields.duration_value)+' '+(units[fields.duration_unit]??'') : empty;
 const statusText=statusLabels[status??'draft']??'Status tercatat: '+String(status).slice(0,80);
 return <div className="space-y-4" data-testid="moderator-contract-document">
   {edit&&<section className="liquid-glass-card space-y-4 rounded-[18px] border border-[var(--border-line)] p-4 sm:p-5 print:hidden" aria-label="Pengaturan draf kesepakatan">
     <div className="flex items-center gap-2"><PenLine size={17} aria-hidden="true" className="text-[var(--accent)]"/><h3 className="text-sm font-bold">Isi draf kesepakatan</h3></div>
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">Isi dan tinjau ketentuan ini bersama moderator sebelum proses tanda tangan. Ketentuan contoh dapat diubah; nama calon moderator, tanggal, tempat, dan kompensasi tidak diisi otomatis.</p>
     <div className="grid gap-3 sm:grid-cols-2">
       {line('Nama pemilik','owner_name')}{!onboarding&&line('Nama moderator','moderator_name')}{line('Tanggal kesepakatan','agreement_date','date')}{line('Tempat','place')}
       {modern&&<>{line('Nama tampilan pemilik','owner_display_name')}{line('Domisili pemilik','owner_domicile')}{!onboarding&&line('Nama tampilan moderator','moderator_display_name')}{!onboarding&&line('Domisili moderator','moderator_domicile')}</>}
     </div>
     <div className="grid grid-cols-2 gap-3">
       {fields.duration_unit==='date'?<label className="block text-xs font-semibold">Tanggal akhir kerja sama (akhir hari UTC)<input className={fieldClass} type="date" value={fields.expiry_date||''} onChange={e=>set('expiry_date',e.target.value)}/><span className="mt-1 block text-[11px] font-normal text-[var(--text-muted)]">Berakhir pada 00.00 UTC hari berikutnya.</span></label>:<label className="block text-xs font-semibold">Durasi kerja sama<input className={fieldClass} type="number" min={1} max={3650} step={1} value={fields.duration_value} onChange={e=>{const value=Number(e.target.value);if(Number.isSafeInteger(value)&&value>=1&&value<=3650)set('duration_value',value);}}/></label>}
       <label className="block text-xs font-semibold">Satuan durasi<select className={fieldClass} value={fields.duration_unit} onChange={e=>set('duration_unit',e.target.value as ContractFields['duration_unit'])}>{Object.entries(units).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     </div>
     {modern&&paragraph('Tujuan penunjukan','purpose')}{paragraph('Ruang lingkup','scope')}{modern?paragraph('Hak dan kewajiban','rights_obligations'):paragraph('Tata tertib dan perilaku','conduct')}{paragraph('Kerahasiaan','confidentiality')}{paragraph('Kompensasi','compensation',true)}{paragraph('Pengakhiran kerja sama','termination')}{modern&&paragraph('Penutup','closing')}{paragraph('Ketentuan tambahan','additional_terms',true)}
     <p className="text-xs leading-relaxed text-[var(--text-muted)]">Pengosongan kompensasi berarti belum dicantumkan, bukan persetujuan bahwa kerja sama tanpa imbalan. Draf ini bukan penetapan keabsahan atau jaminan keberlakuan hukum.</p>
   </section>}
   <style>{FORMAL_PAPER_CSS}</style>
   <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
     <h3 className="flex items-center gap-2 text-sm font-bold"><FileText size={17} aria-hidden="true" className="text-[var(--accent)]"/>Pratinjau dokumen</h3>
     <div className="flex flex-wrap items-center gap-2">
       <button type="button" className="liquid-glass-pill-btn rounded-full px-3 py-2 text-xs font-semibold" onClick={()=>{setZoom(Math.max(.4,Number((scale-.1).toFixed(1))));setFit(false);}} aria-label="Perkecil" disabled={!fit&&zoom<=.4}>−</button>
       <button type="button" className="liquid-glass-pill-btn rounded-full px-3 py-2 text-xs font-semibold" onClick={()=>setFit(true)} aria-pressed={fit}>Pas layar · {Math.round(scale*100)}%</button>
       <button type="button" className="liquid-glass-pill-btn rounded-full px-3 py-2 text-xs font-semibold" onClick={()=>{setZoom(Math.min(1.5,Number((scale+.1).toFixed(1))));setFit(false);}} aria-label="Perbesar" disabled={!fit&&zoom>=1.5}>+</button>
       <button type="button" onClick={()=>void exportPdf()} disabled={pdfBusy} className="liquid-glass-pill-btn inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"><Download size={15} aria-hidden="true"/>{pdfBusy?'Membuat PDF…':'Unduh PDF'}</button>
       <button type="button" onClick={()=>printPrivateDocument(paper.current)} className="liquid-glass-pill-btn inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"><Printer size={15} aria-hidden="true"/>Cetak / Simpan PDF</button>
     </div>
   </div>
   <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-relaxed text-[var(--text-muted)] print:hidden">
     <strong>{statusText}</strong><span>Aktivasi: {formatTimestamp(activatedAt)}</span><span>Berakhir: {formatTimestamp(expiresAt)}</span>
     <span>PDF unduhan menggunakan Times Roman (setara metrik Times New Roman); cetak menggunakan font peramban.</span>
   </div>
   {pdfError&&<p role="alert" className="text-xs text-red-600 print:hidden">{pdfError}</p>}
   <div ref={viewport} className="contract-paper-viewport">
    <article ref={paper} id="moderator-contract-print" className="moderator-contract-document contract-paper-set" style={{zoom:scale} as CSSProperties} aria-label="Perjanjian Kerja Sama Moderator">
     <section className="contract-paper">
       <header className="contract-paper-header">
         <img src={logoUrl} alt="Logo Daffa Zain Portfolio" referrerPolicy="no-referrer"/>
         <div><h2>zainproject.</h2><p>myzainportfolio.netlify.app</p></div>
       </header>
       <div className="contract-paper-title">
         <h2>PERJANJIAN KERJA SAMA MODERATOR<br/>DAFFA ZAIN PORTFOLIO</h2>
         <p>NOMOR: {documentNumber?.trim()||'— Belum diterbitkan —'}</p>
         <p>Bantarsari, Cilacap, Jawa Tengah 53258</p>
         {status==='sample'?<p><strong>CONTOH · BUKAN DOKUMEN TERSIMPAN</strong></p>:!fullySigned&&<p><strong>BELUM DISAHKAN</strong></p>}
       </div>
       <p>Perjanjian kerja sama ini dibuat oleh kedua pihak berikut:</p>
       <p><strong>PIHAK PERTAMA</strong></p>
       <DetailRows rows={[
         ['Nama lengkap',present(fields.owner_name)],
         ['Nama tampilan',present(fields.owner_display_name||'')],
         ['Domisili',present(fields.owner_domicile||'')],
         ['Kedudukan','Pemilik / Developer Project'],
       ]}/>
       <p><strong>PIHAK KEDUA</strong></p>
       <DetailRows rows={[
         ['Nama lengkap',present(moderatorName)],
         ['Nama tampilan',present(onboarding?(candidate?.display_name||''):(fields.moderator_display_name||''))],
         ['Domisili',present(onboarding?(candidate?.domicile||''):(fields.moderator_domicile||''))],
         ['Kedudukan','Pihak Kedua / Moderator'],
         ['Tanggal',formatCalendarDate(fields.agreement_date)],
         ['Tempat',present(fields.place)]
       ]}/>
       {modern?<section className="contract-paper-section">
         <h3><span>PASAL 1</span><span>RUANG LINGKUP DAN KEWENANGAN</span></h3>
         <ol className="contract-formal-list"><li>{present(fields.purpose||'')}</li><li>{present(fields.scope)}</li><li>{present(fields.rights_obligations||'')}</li>{fields.conduct.trim()&&fields.conduct.trim()!==fields.rights_obligations?.trim()&&<li>{fields.conduct}</li>}</ol>
       </section>:<>
         {clause(1,'Ruang lingkup kerja sama',present(fields.scope))}
         {clause(2,'Jangka waktu',<span>Durasi yang dicantumkan: <strong>{duration}</strong>. Waktu aktivasi dan akhir akses ditampilkan sesuai catatan sistem, jika tersedia.</span>)}
         {clause(3,'Tata tertib dan perilaku',present(fields.conduct))}
       </>}
       <p className="contract-page-number">1</p>
     </section>
     <section className="contract-paper">
       {modern?<section className="contract-paper-section">
         <h3><span>PASAL 2</span><span>MASA BERLAKU DAN KETENTUAN KERJA SAMA</span></h3>
         <ol className="contract-formal-list">
           <li><p>Masa berlaku kerja sama ditetapkan sebagai berikut:</p><DetailRows rows={[[ 'Masa berlaku',duration ]]}/></li>
           <li>{fields.compensation.trim()||'Kompensasi: belum dicantumkan.'}</li>
           <li>{extensionTerms}</li>
           <li>{present(fields.confidentiality)}</li>
           <li>{present(fields.termination)}</li>
           <li>{present(fields.closing||'')}</li>
           {fields.additional_terms.trim()&&<li>{fields.additional_terms}</li>}
         </ol>
       </section>:<>
         {clause(4,'Kerahasiaan',present(fields.confidentiality))}
         {clause(5,'Kompensasi',fields.compensation.trim()||'Belum dicantumkan. Tidak ada asumsi mengenai ada atau tidaknya imbalan.')}
         {clause(6,'Pengakhiran kerja sama',present(fields.termination))}
         {clause(7,'Ketentuan tambahan',fields.additional_terms.trim()||'Tidak ada ketentuan tambahan yang dicantumkan.')}
       </>}
       <section className="contract-paper-section">
         <h3>PENGESAHAN</h3>
         <p className="contract-signature-date" style={{textAlign:'center'}}>{present(fields.place)}, {formatCalendarDate(fields.agreement_date)}</p>
         <div className="contract-formal-signatures">
           <SignatureBlock role="Pihak Pertama" name={fields.owner_name} signature={ownerSignature} signedAt={ownerSignedAt}/>
           <SignatureBlock role="Pihak Kedua" name={moderatorName} signature={moderatorSignature} signedAt={moderatorSignedAt}/>
         </div>
       </section>
       <p className="contract-page-number">2</p>
     </section>
    </article>
   </div>
 </div>;
}
