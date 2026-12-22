import FlagIcon from '@/src/components/ui/FlagIcon';
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { ARCHIVE_LANGUAGES, localValue, safeArchiveUrl, type ArchiveCatalogEntry, type ArchiveConfigRow, type ArchiveMetadata, type ManagedCategory, type SortMode, type useManagedArchive } from '@/src/utils/managedArchive';
import type { SupportedLanguage } from '@/src/utils/portfolio';

type Props={startOpen?:boolean;onChange?:()=>void;catalog:ArchiveCatalogEntry[]; manager:ReturnType<typeof useManagedArchive>; language:SupportedLanguage; originalFor:(id:string,locale:SupportedLanguage)=>(ArchiveCatalogEntry & {body?:string})|undefined};
const countryCodes:Record<SupportedLanguage,string>={en:'UK',id:'ID','zh-CN':'CN',ja:'JP',ko:'KR',ru:'RU'};
const languageNames:Record<SupportedLanguage,string>={en:'English',id:'Bahasa Indonesia','zh-CN':'中文',ja:'日本語',ko:'한국어',ru:'Русский'};
const categories:ManagedCategory[]=['books','journal','berkshire','notes'];
const labels={books:'Books / E-books',journal:'Journal articles',berkshire:'Berkshire letters',notes:'Personal notes'};
const modes:Record<SortMode,string>={default:'Original order',manual:'Manual order',newest:'Date / time · newest first',oldest:'Date / time · oldest first',title:'Title A–Z'};
const button='liquid-glass-pill-btn inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold disabled:opacity-40';
const field='w-full rounded-xl border border-[var(--border-line)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]';
function toRow(entry:ArchiveCatalogEntry, existing?:ArchiveConfigRow):ArchiveConfigRow {
  return existing || {entry_id:entry.id,category:entry.category,status:'visible',sort_order:null,sort_date:null,metadata:{}};
}
export default function ArchiveManagerPanel({catalog,manager,language,originalFor,startOpen=false,onChange}:Props) {
  const [open,setOpen]=useState(startOpen);
  const [category,setCategory]=useState<ManagedCategory>('books');
  const [status,setStatus]=useState<'all'|'visible'|'hidden'|'deleted'>('all');
  const [query,setQuery]=useState('');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [editing,setEditing]=useState<ArchiveCatalogEntry|null>(null);
  const [draft,setDraft]=useState<ArchiveConfigRow|null>(null);
  const [locale,setLocale]=useState<SupportedLanguage>('en');
  const allCatalog=useMemo(()=>[...catalog,...manager.rows.filter(r=>r.entry_id.startsWith('custom:')&&r.category!=='settings').map(r=>({
    id:r.entry_id,category:r.category as ManagedCategory,title:localValue(r.metadata.title,language,localValue(r.metadata.title,'en','Untitled entry')),
    author:r.metadata.author,date:r.sort_date||undefined,description:localValue(r.metadata.description,language),source:r.metadata.source,url:r.metadata.url
  }))],[catalog,manager.rows,language]);
  const sorted=manager.sort(allCatalog.filter(e=>e.category===category),category,e=>e.id,e=>e.date||'',e=>e.title);
  const rows=sorted.filter(e=>(status==='all'||(manager.map.get(e.id)?.status||'visible')===status)&&(!query||manager.text(e.id,'title',e.title).toLowerCase().includes(query.toLowerCase())));
  async function apply(changes:ArchiveConfigRow[], message:string) {
    setBusy(true);setNotice('');setError('');
    try { await manager.save(changes);onChange?.();setNotice(message);return true; }
    catch(e){setError(e instanceof Error?e.message:'Unable to save archive.');return false;}
    finally{setBusy(false);}
  }
  const setMode=(mode:SortMode)=>apply([{entry_id:'sort:'+category,category:'settings',status:'visible',sort_order:null,sort_date:null,metadata:{mode}}],'Archive sorting saved.');
  function edit(e:ArchiveCatalogEntry) {setEditing(e);setDraft({...toRow(e,manager.map.get(e.id))});setLocale(language);}
  function add(){
    const e={id:'custom:'+crypto.randomUUID(),category,title:'',date:new Date().toISOString()};
    edit(e);
  }
  const original=editing?originalFor(editing.id,locale):undefined;
  const examples:Record<ManagedCategory,{title:string;description:string;author:string;source:string}> = {
    books:{title:'Book title',description:'One concise paragraph about the book',author:'Author name',source:'Publisher or original source'},
    journal:{title:'Published article title',description:'Abstract or verified summary',author:'Authors as published',source:'Journal name / DOI'},
    berkshire:{title:'Shareholder letter title',description:'Optional summary of the letter',author:'Letter author',source:'Official Berkshire Hathaway source'},
    notes:{title:'Note title',description:'Original quote or short introduction',author:'Author / attribution',source:'Personal notes or collection name'}
  };
  const example=examples[draft?.category==='settings'?'books':draft?.category||category];
  const update=(value:Partial<ArchiveConfigRow>)=>setDraft(d=>d?{...d,...value}:d);
  const meta=(value:Partial<ArchiveMetadata>)=>setDraft(d=>d?{...d,metadata:{...d.metadata,...value}}:d);
  const localized=(key:'title'|'description'|'body',value:string)=>setDraft(d=>d?{...d,metadata:{...d.metadata,[key]:{...d.metadata[key],[locale]:value}}}:d);
  async function move(entry:ArchiveCatalogEntry,delta:number){
    const list=[...sorted];const i=list.findIndex(e=>e.id===entry.id);const j=i+delta;if(i<0||j<0||j>=list.length)return;
    [list[i],list[j]]=[list[j],list[i]];
    const reordered=list.map((e,index)=>({...toRow(e,manager.map.get(e.id)),sort_order:index}));
    await apply([...reordered,{entry_id:'sort:'+category,category:'settings',status:'visible',sort_order:null,sort_date:null,metadata:{mode:'manual'}}],'Archive order saved.');
  }
  async function saveDraft(){
    if(!draft||!editing)return;
    if(draft.entry_id.startsWith('custom:')&&!Object.values(draft.metadata.title||{}).some(v=>v?.trim())) {setError('A title is required.');return;}
    if(draft.metadata.url&&!safeArchiveUrl(draft.metadata.url)){setError('Use a valid HTTPS source URL.');return;}
    if(draft.metadata.cover&&!safeArchiveUrl(draft.metadata.cover)){setError('Use a valid HTTPS cover URL.');return;}
    if(draft.entry_id.startsWith('custom:')&&draft.category!=='notes'&&!draft.metadata.url){setError('An original document URL is required.');return;}
    if(await apply([draft],'Archive entry saved.')){setEditing(null);setDraft(null);}
  }
  return <section className="liquid-glass-card my-6 rounded-[24px] p-4 sm:p-6" aria-label="Archive administration">
    <button type="button" className="flex w-full items-center justify-between gap-3 text-left" onClick={()=>setOpen(!open)} aria-expanded={open}>
      <div><span className="font-ea-mono text-xs font-semibold tracking-widest text-[var(--accent-text)]">ADMIN · ARCHIVE</span><h3 className="mt-1 text-xl font-bold">Manage Reading & Notes Archive</h3><p className="mt-1 text-xs text-[var(--text-muted)]">Manage entries, languages, visibility and display order.</p></div><ChevronDown className={open?'rotate-180':''}/>
    </button>
    {open&&<div className="mt-5 space-y-4">
      {!manager.ready&&<p role="alert" className="rounded-xl border border-amber-500/50 p-3 text-sm">Archive database unavailable: {manager.error||'Loading…'} <button className={button} onClick={()=>void manager.reload()}>Retry</button></p>}
      <div className="flex flex-wrap gap-2">{categories.map(c=><button key={c} type="button" aria-pressed={category===c} className={button+(category===c?' bg-[var(--accent-btn)] text-white':'')} onClick={()=>{setCategory(c);setEditing(null);setDraft(null);}}>{labels[c]}</button>)}</div>
      <div className="grid gap-2 sm:grid-cols-3"><input className={field} aria-label="Search archive entries" placeholder={'Search '+labels[category].toLowerCase()+'…'} value={query} onChange={e=>setQuery(e.target.value)}/><select className={field} aria-label="Visibility filter" value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option value="all">All statuses</option><option value="visible">Visible</option><option value="hidden">Hidden</option><option value="deleted">Trash</option></select><select aria-label="Display sort order" className={field} value={manager.map.get('sort:'+category)?.metadata.mode||'default'} disabled={busy||!manager.ready} onChange={e=>void setMode(e.target.value as SortMode)}>{Object.entries(modes).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></div>
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-[var(--text-muted)]">{rows.length} / {sorted.length} entries</span><button type="button" className={button} disabled={busy||!manager.ready} onClick={add}><Plus size={14}/> Add entry</button></div>
      {(notice||error)&&<p role={error?'alert':'status'} className={'rounded-xl border p-3 text-sm '+(error?'border-red-500/40 text-red-600':'border-emerald-500/40 text-emerald-600')}>{error||notice}</p>}
      {draft&&editing&&<div className="rounded-2xl border border-[var(--border-line)] p-4 space-y-3">
        <div className="flex items-center justify-between"><h4 className="font-bold">{editing.title||'New entry'}</h4><button className={button} onClick={()=>{setEditing(null);setDraft(null);}}><X size={15}/> Cancel</button></div>
        <div className="flex flex-wrap gap-2">{ARCHIVE_LANGUAGES.map(l=><button key={l} className={button+(locale===l?' bg-[var(--accent-btn)] text-white':'')} aria-label={languageNames[l]} title={languageNames[l]} aria-pressed={locale===l} onClick={()=>setLocale(l)}><FlagIcon code={l}/>{countryCodes[l]}</button>)}</div>
        <p className="text-xs text-[var(--text-muted)]">Original content is shown in the fields as a placeholder. Leave an override empty to keep the original text for that language.</p>
        <label className="block text-xs">Display title ({locale})<input className={field} value={draft.metadata.title?.[locale]||''} placeholder={original?.title||example.title} onChange={e=>localized('title',e.target.value)}/></label>
        <label className="block text-xs">Description ({locale})<textarea rows={3} className={field} value={draft.metadata.description?.[locale]||''} placeholder={original?.description||example.description} onChange={e=>localized('description',e.target.value)}/></label>
        {draft.category==='notes'&&<label className="block text-xs">Note body ({locale})<textarea rows={5} className={field} value={draft.metadata.body?.[locale]||''} placeholder={original?.body||'Write the full reflection or note here…'} onChange={e=>localized('body',e.target.value)}/></label>}
        <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs">Author / attribution<input className={field} value={draft.metadata.author||''} placeholder={original?.author||editing.author||example.author} onChange={e=>meta({author:e.target.value})}/></label><label className="text-xs">Source / publication<input className={field} value={draft.metadata.source||''} placeholder={original?.source||editing.source||example.source} onChange={e=>meta({source:e.target.value})}/></label>
        <label className="text-xs">Sort date and time<input className={field} type="datetime-local" value={draft.sort_date?new Date(new Date(draft.sort_date).getTime()-new Date(draft.sort_date).getTimezoneOffset()*60000).toISOString().slice(0,16):''} onChange={e=>update({sort_date:e.target.value?new Date(e.target.value).toISOString():null})}/><span className="opacity-70">Original: {editing.date||'Not set'}</span></label>
        <label className="text-xs">Manual order<input className={field} type="number" min={0} max={100000} placeholder={String(Math.max(0,sorted.findIndex(entry=>entry.id===editing.id)))} value={draft.sort_order??''} onChange={e=>update({sort_order:e.target.value===''?null:Number(e.target.value)})}/></label></div>
        {draft.entry_id.startsWith('custom:')&&<><label className="block text-xs">Original document HTTPS URL<input className={field} type="url" placeholder={editing.url||'https://example.com/document.pdf'} value={draft.metadata.url||''} onChange={e=>meta({url:e.target.value})}/></label><label className="block text-xs">Cover image HTTPS URL<input className={field} type="url" placeholder="https://example.com/cover.jpg" value={draft.metadata.cover||''} onChange={e=>meta({cover:e.target.value})}/></label></>}
        <button className={button+' bg-[var(--accent-btn)] text-white'} disabled={busy||!manager.ready} onClick={()=>void saveDraft()}>{busy?'Saving…':'Save changes'}</button>
      </div>}
      <div className="max-h-[32rem] overflow-auto rounded-2xl border border-[var(--border-line)] divide-y divide-[var(--border-line)]">
        {rows.map(e=>{const state=manager.map.get(e.id)?.status||'visible';const i=sorted.indexOf(e);return <div key={e.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="break-words font-semibold text-sm">{manager.text(e.id,'title',e.title)}</div><div className="mt-1 text-xs text-[var(--text-muted)]">{state} · {manager.date(e.id,e.date||'No date').split('T')[0]}</div></div><div className="flex shrink-0 flex-wrap gap-1">
          <button title="Move up" aria-label={'Move up '+e.title} disabled={busy||!manager.ready||i===0} className={button} onClick={()=>void move(e,-1)}><ArrowUp size={14}/></button><button title="Move down" aria-label={'Move down '+e.title} disabled={busy||!manager.ready||i===sorted.length-1} className={button} onClick={()=>void move(e,1)}><ArrowDown size={14}/></button>
          <button disabled={busy||!manager.ready} className={button} onClick={()=>edit(e)}><Pencil size={14}/> Edit</button>
          {state==='deleted'?<button disabled={busy||!manager.ready} className={button} onClick={()=>void apply([{...toRow(e,manager.map.get(e.id)),status:'visible'}],'Entry restored.')}><RotateCcw size={14}/> Restore</button>:<><button disabled={busy||!manager.ready} className={button} onClick={()=>void apply([{...toRow(e,manager.map.get(e.id)),status:state==='visible'?'hidden':'visible'}],state==='visible'?'Entry hidden.':'Entry visible.')}>{state==='visible'?<><EyeOff size={14}/> Hide</>:<><Eye size={14}/> Show</>}</button><button disabled={busy||!manager.ready} className={button+' text-red-500'} onClick={()=>void apply([{...toRow(e,manager.map.get(e.id)),status:'deleted'}],'Entry moved to trash. Restore it any time.')}><Trash2 size={14}/> Trash</button></>}
        </div></div>})}
      </div>
    </div>}
  </section>
}
