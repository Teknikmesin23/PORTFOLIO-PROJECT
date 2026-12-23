import {createContext,useContext,useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import type {SupportedLanguage} from '@/src/utils/portfolio';
export type PortfolioStatus='visible'|'hidden'|'deleted';
export type PortfolioSort='default'|'manual'|'newest'|'oldest'|'title';
export type PortfolioValue=string|number|boolean|string[]|Record<string,unknown>;
export interface PortfolioRow{
  group_key:string; entry_id:string; status:PortfolioStatus; sort_order:number|null;
  sort_date:string|null; created:boolean; metadata:Record<string,unknown>;
  localized:Partial<Record<SupportedLanguage,Record<string,unknown>>>;
}
export const PORTFOLIO_LANGUAGES:SupportedLanguage[]=['en','id','zh-CN','ja','ko','ru'];
export const basePortfolioRow=(group:string,id:string):PortfolioRow=>({group_key:group,entry_id:id,status:'visible',sort_order:null,sort_date:null,created:false,metadata:{},localized:{}});
const keyFor=(group:string,id:string)=>group+'\u0000'+id;
const safeKey=(key:string)=>!['__proto__','prototype','constructor'].includes(key);
const isPlain=(v:unknown):v is Record<string,unknown>=>Boolean(v&&typeof v==='object'&&!Array.isArray(v));
function sameType(value:unknown,fallback:unknown):boolean{
 if(fallback==null)return typeof value==='string'||typeof value==='number'||typeof value==='boolean'||Array.isArray(value)&&value.every(v=>typeof v==='string');
 if(Array.isArray(fallback))return Array.isArray(value)&&value.every(v=>typeof v==='string');
 if(typeof fallback==='number')return typeof value==='number'&&Number.isFinite(value);
 if(isPlain(fallback))return isPlain(value);
 return typeof value===typeof fallback;
}
export function safePublicUrl(value:unknown,key='url'):boolean{
 if(typeof value!=='string')return false;
 if(!value)return true;
 if(value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\'))return true;
 try {const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}
}
function safeField(name:string,value:unknown):boolean{
 if(!safeKey(name)||name==='id'||name==='entry_id')return false;
 if(/(?:url|src|href|cvPath)$/i.test(name))return safePublicUrl(value,name);
 return true;
}
function mergeValues(base:Record<string,unknown>,patch:Record<string,unknown>|undefined):Record<string,unknown>{
 if(!patch)return base;
 const next={...base};
 for(const [key,value] of Object.entries(patch)){if(!safeField(key,value))continue;if(Object.prototype.hasOwnProperty.call(base,key)&&!sameType(value,base[key]))continue;next[key]=value;}
 return next;
}
function translateTree<T>(tree:T,path:string[],replacement:unknown):T{
 const [k,...tail]=path;if(!k||!safeKey(k)||tree==null||typeof tree!=='object'||!Object.prototype.hasOwnProperty.call(tree,k))return tree;
 const current=(tree as Record<string,unknown>)[k];
 const next=tail.length?translateTree(current,tail,replacement):typeof current==='string'&&typeof replacement==='string'&&(!/(?:url|src|href)$/i.test(k)||safePublicUrl(replacement,k))?replacement:current;
 if(next===current)return tree;
 if(Array.isArray(tree)){const cloned=[...tree];cloned[Number(k)]=next;return cloned as T;}
 return {...tree,[k]:next};
}
export function createPortfolioView(rows:PortfolioRow[],language:SupportedLanguage){
 const map=new Map(rows.map(row=>[keyFor(row.group_key,row.entry_id),row]));
 const row=(group:string,id:string)=>map.get(keyFor(group,id));
 const visible=(group:string,id:string)=>!row(group,id)||row(group,id)?.status==='visible';
 const enabled=(section:string)=>visible('sections',section);
 const field=<T,>(group:string,id:string,key:string,fallback:T):T=>{
   const item=row(group,id); const local=item?.localized?.[language]?.[key]; const general=item?.metadata?.[key];
   const alternative=item?.created?Object.values(item.localized||{}).find(v=>v&&v[key]!==undefined&&v[key]!=='')?.[key]:undefined;
   for(const value of item?.created?[local,alternative,general]:[local,general])if(value!==undefined&&safeField(key,value)&&sameType(value,fallback))return value as T;return fallback;
 };
 const entries=<T,>(group:string,defaults:T[],getId:(v:T)=>string):T[]=>{
   const source=defaults.map((value,index)=>({id:getId(value),value,index}));
   const known=new Set(source.map(x=>x.id));
   for(const r of rows)if(r.group_key===group&&r.created&&r.status==='visible'&&!known.has(r.entry_id))source.push({id:r.entry_id,value:({...r.metadata,...Object.values(r.localized||{})[0],id:r.entry_id}) as T,index:source.length});
   const mode=(row('sort',group)?.metadata?.mode||'default') as PortfolioSort;
   return source.filter(({id})=>visible(group,id)).map(item=>{
     const r=row(group,item.id);
     const value=isPlain(item.value)?mergeValues(mergeValues(mergeValues(item.value,r?.metadata),r?.created?Object.values(r.localized||{})[0]:undefined),r?.localized?.[language]) as T:item.value;
     return {...item,value};
   }).sort((a,b)=>{
    const ar=row(group,a.id),br=row(group,b.id);
    if(mode==='manual')return (ar?.sort_order??10000+a.index)-(br?.sort_order??10000+b.index);
    const av=a.value as Record<string,unknown>,bv=b.value as Record<string,unknown>;
    if(mode==='newest'||mode==='oldest'){const da=Date.parse(String(ar?.sort_date||av.date||av.issuedDate||av.year||''))||0,db=Date.parse(String(br?.sort_date||bv.date||bv.issuedDate||bv.year||''))||0;return (mode==='newest'?db-da:da-db)||a.index-b.index;}
    if(mode==='title')return String(av.title||av.officialTitle||av.name||av.label||a.id).localeCompare(String(bv.title||bv.officialTitle||bv.name||bv.label||b.id),language)||a.index-b.index;
    return a.index-b.index;
   }).map(x=>x.value);
 };
 const translate=<T,>(lang:SupportedLanguage,original:T):T=>{
  let result=original;
  for(const item of rows)if(item.group_key==='translations'&&item.status==='visible'&&typeof item.localized?.[lang]?.value==='string')result=translateTree(result,item.entry_id.split('.'),item.localized[lang]?.value);
  return result;
 };
 return {row,visible,enabled,field,entries,translate};
}
interface ContextValue extends ReturnType<typeof createPortfolioView>{
 rows:PortfolioRow[];ready:boolean;error:string;isAdmin:boolean;
 setAdmin:(admin:boolean)=>void;setLanguage:(locale:SupportedLanguage)=>void;
 save:(changes:PortfolioRow[])=>Promise<void>;reload:()=>Promise<void>;
}
const Context=createContext<ContextValue|null>(null);
export function PortfolioManagementProvider({children}:{children:ReactNode}){
 const [rows,setRows]=useState<PortfolioRow[]>([]);
 const [language,setLanguage]=useState<SupportedLanguage>('en');
 const [isAdmin,setAdmin]=useState(false);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState('');
 const version=useRef(0);
 const previousRows=useRef<PortfolioRow[]>([]);
 const reload=useCallback(async()=>{
   const run=++version.current;
   try{
    const {getSupabaseClient}=await import('@/src/utils/supabaseComments');
    const client=getSupabaseClient();if(!client)throw new Error('Portfolio database is not configured.');
    const {data,error:e}=isAdmin?await client.from('portfolio_content_config').select('group_key,entry_id,status,sort_order,sort_date,created,metadata,localized'):await client.rpc('get_portfolio_content_config');
    if(e)throw new Error(e.message);
    if(run!==version.current)return;
    const next=(data||[]) as PortfolioRow[];
    // Empty/default config should not notify the whole portfolio or re-run its animations.
    if(JSON.stringify(previousRows.current)!==JSON.stringify(next)){previousRows.current=next;setRows(next);}
    if(isAdmin){setReady(true);setError('');}
   }catch(e){if(run===version.current&&isAdmin){setError(e instanceof Error?e.message:'Unable to load portfolio content.');}}
 },[isAdmin]);
 useEffect(()=>{
   if(isAdmin)setReady(false);
   const immediate=isAdmin||(window.self!==window.top&&new URLSearchParams(window.location.search).get('studioPreview')==='1');
   // Keep the configured content authoritative, but avoid competing with the hero's first paint/input.
   let idle:number|undefined;
   const timer=window.setTimeout(()=>{
     if(!immediate&&typeof window.requestIdleCallback==='function'){
       idle=window.requestIdleCallback(()=>void reload(),{timeout:1800});
     }else void reload();
   },immediate?0:1500);
   return()=>{window.clearTimeout(timer);if(idle!==undefined)window.cancelIdleCallback(idle);version.current++;};
 },[reload,isAdmin]);
 const save=useCallback(async(changes:PortfolioRow[])=>{
   if(!isAdmin)throw new Error('Verified administrator required.');
   const {getSupabaseClient}=await import('@/src/utils/supabaseComments');const client=getSupabaseClient();
   if(!client)throw new Error('Portfolio database is not configured.');
   const {error:e}=await client.from('portfolio_content_config').upsert(changes.map(r=>({...r,updated_at:new Date().toISOString()})),{onConflict:'group_key,entry_id'});
   if(e)throw new Error(e.message);
   await reload();
 },[isAdmin,reload]);
 const view=useMemo(()=>createPortfolioView(rows,language),[rows,language]);
 const value=useMemo(()=>({...view,rows,ready,error,isAdmin,setAdmin,setLanguage,save,reload}),[view,rows,ready,error,isAdmin,save,reload]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function usePortfolioManagement():ContextValue{
 const context=useContext(Context);if(!context)throw new Error('PortfolioManagementProvider missing');return context;
}
