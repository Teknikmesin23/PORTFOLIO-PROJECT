import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabaseClient } from '@/src/utils/supabaseComments';
import type { SupportedLanguage } from '@/src/utils/portfolio';

export type ManagedCategory = 'books'|'journal'|'berkshire'|'notes';
export type ArchiveStatus = 'visible'|'hidden'|'deleted';
export type SortMode = 'default'|'manual'|'newest'|'oldest'|'title';
export const ARCHIVE_LANGUAGES: SupportedLanguage[] = ['en','id','zh-CN','ja','ko','ru'];
type Localized = Partial<Record<SupportedLanguage,string>>;
export interface ArchiveMetadata {
  title?: Localized;
  description?: Localized;
  author?: string;
  source?: string;
  url?: string;
  cover?: string;
  body?: Localized;
  mode?: SortMode;
}
export interface ArchiveConfigRow {
  entry_id: string;
  category: ManagedCategory|'settings';
  status: ArchiveStatus;
  sort_order: number|null;
  sort_date: string|null;
  metadata: ArchiveMetadata;
}
export interface ArchiveCatalogEntry {
  id: string;
  category: ManagedCategory;
  title: string;
  author?: string;
  date?: string;
  description?: string;
  source?: string;
  url?: string;
}
export const localValue = (value: Localized|undefined, language: SupportedLanguage, fallback = '') => value?.[language]?.trim() || fallback;
export function safeArchiveUrl(value: string|undefined): string {
  if (!value) return '';
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function createArchiveManager(rows: ArchiveConfigRow[], language: SupportedLanguage) {
  const map = new Map(rows.map(row => [row.entry_id,row]));
  function visible(id:string) { return !map.has(id) || map.get(id)?.status === 'visible'; }
  function text(id:string, field:'title'|'description'|'body', fallback:string) { return localValue(map.get(id)?.metadata?.[field],language,fallback); }
  function field(id:string, name:'author'|'source'|'url'|'cover', fallback:string) { const value=map.get(id)?.metadata?.[name]?.trim(); return (name === 'url' || name === 'cover' ? safeArchiveUrl(value) : value) || fallback; }
  function date(id:string,fallback:string) { return map.get(id)?.sort_date || fallback; }
  function sort<T>(items:T[],category:ManagedCategory,id:(v:T)=>string,dateFn:(v:T)=>string,title:(v:T)=>string):T[] {
    const mode = map.get('sort:'+category)?.metadata.mode || 'default';
    return [...items].map((item,index)=>({item,index})).sort((a,b)=>{
      const x=id(a.item), y=id(b.item);
      if(mode==='manual') return (map.get(x)?.sort_order ?? 10000+a.index)-(map.get(y)?.sort_order ?? 10000+b.index);
      if(mode==='newest'||mode==='oldest') {
        const d1=Date.parse(date(x,dateFn(a.item)))||0, d2=Date.parse(date(y,dateFn(b.item)))||0;
        return (mode==='newest'?d2-d1:d1-d2)||a.index-b.index;
      }
      if(mode==='title') return text(x,'title',title(a.item)).localeCompare(text(y,'title',title(b.item)));
      return a.index-b.index;
    }).map(x=>x.item);
  }
  const custom = rows.filter(r=>r.entry_id.startsWith('custom:')&&r.category!=='settings'&&r.status==='visible');
  return { map,visible,text,field,date,sort,custom };
}
export function useManagedArchive(admin:boolean,language:SupportedLanguage) {
  const [rows,setRows] = useState<ArchiveConfigRow[]>([]);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const load = useCallback(async () => {
    const client=getSupabaseClient();
    if(!client) { setError('Archive database is unavailable.'); return; }
    const {data,error:e}=admin
      ? await client.from('reading_archive_config').select('entry_id,category,status,sort_order,sort_date,metadata')
      : await client.rpc('get_reading_archive_config');
    if(e) { setError(e.message); return; }
    setRows((data || []) as ArchiveConfigRow[]); setReady(true); setError('');
  },[admin]);
  useEffect(()=>{setReady(false);setRows([]);void load();const id=window.setInterval(()=>{void load();},30000);return()=>window.clearInterval(id);},[load]);
  const save=useCallback(async(changes:ArchiveConfigRow[])=>{
    if(!admin) throw new Error('Verified admin required.');
    const client=getSupabaseClient(); if(!client) throw new Error('Archive database is unavailable.');
    const {error:e}=await client.from('reading_archive_config').upsert(changes.map(row=>({...row,updated_at:new Date().toISOString()})),{onConflict:'entry_id'});
    if(e) throw new Error(e.message);
    await load();
  },[admin,load]);
  const manager=useMemo(()=>createArchiveManager(rows,language),[rows,language]);
  return {...manager,rows,ready,error,save,reload:load};
}
