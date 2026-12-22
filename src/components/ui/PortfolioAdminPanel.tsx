import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import './portfolio-admin.css';
import {ArrowDown,ArrowUp,Eye,EyeOff,Pencil,Plus,RefreshCw,RotateCcw,Trash2,X,LayoutDashboard,ShieldCheck,Search,Globe2,ExternalLink,UserRound,BookOpen,GalleryHorizontal,GraduationCap,Monitor,Tablet,Smartphone,PanelsTopLeft,ChevronDown} from 'lucide-react';
import {useLocale} from '@/src/context/PreferencesContext';
import {usePortfolioManagement,basePortfolioRow,PORTFOLIO_LANGUAGES,safePublicUrl,type PortfolioRow,type PortfolioStatus,type PortfolioSort} from '@/src/context/PortfolioManagementContext';
import {LOCATION_REGIONS} from '@/src/data/locationRegions';
import {PORTRAIT_SRC} from '@/src/styles/editorialAssets';
import {TRANSLATIONS} from '@/src/data/translations';
import {AUTHOR_PROFILE,EDUCATION_MILESTONES,PORTFOLIO_WORKS,PROJECT_DEVELOPMENTS,CERTIFICATES,GALLERY_ARTWORKS} from '@/src/data/portfolioData';
import type {SupportedLanguage,WorkItem} from '@/src/utils/portfolio';

type Obj=Record<string,unknown>;
type Entry={id:string;name:string;data:Obj;localized:Obj};
type Group={key:string;label:string;items:Entry[];template?:Obj};
const btn='pa-button inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-40';
const input='pa-input w-full rounded-xl px-3 py-2 text-sm outline-none';
const sortLabels:Record<PortfolioSort,string>={default:'Original',manual:'Manual',newest:'Newest date/time',oldest:'Oldest date/time',title:'Title A–Z'};
const sectionList=[['about','Biography / skills'],['skills','Skills'],['education','Education'],['books','Works'],['publications','Publications'],['experience','Experience'],['projects','Project development'],['certificates','Certificates'],['gallery','Gallery'],['journal','Reading & Notes Archive'],['location','Location'],['contact','Contact'],['comments','Comments'],['playlist','Playlists']];
const allowedSections=['hero','about','education','books','certificates','gallery','journal','map','contact','nav','controls','footer'];
const sharedFields=new Set(['id','year','date','period','issuedDate','locationUrl','locationType','logoUrl','badgeCode','visual','externalUrl','url','previewSrc','src','focalX','focalY','art','colors','pages','category','metaType','certificateNo','score','email','phone','linkedinUrl','githubUrl','orcidUrl','instagramUrl','polimesinUrl','jrmUrl','cvPath','mapsUrl','photoUrl','portraitSrc','iconSrc','href','icon','invertInDark']);
const enumFields:Record<string,string[]>={art:['sunrise','lamp','path','days'],visual:['foundation','olympiad','informatics','thesis','studio','research'],locationType:['university','school'],category:['credential','accreditation','Publications','Books','Monographs','Essays'],metaType:['location','category']};
const text=(value:unknown)=>typeof value==='string'?value:Array.isArray(value)?value.join('\n'):value==null?'':String(value);
const entry=(value:Obj,local:Obj={}):Entry=>({id:String(value.id),name:String(local.title||local.displayTitle||local.name||value.title||value.officialTitle||value.name||value.label||value.id),data:value,localized:local});
function makeCatalog(locale:SupportedLanguage,experience:WorkItem[],rows:PortfolioRow[]):Group[]{
 const t=TRANSLATIONS[locale];
 const about=t.about;
 const skillGroups=about.skillGroups.map(g=>entry({...g,items:[]},{title:g.title,note:g.note||''}));
 const extraSkillGroups=rows.filter(r=>r.group_key==='skillGroups'&&r.created).map(r=>({id:r.entry_id,title:String(r.localized?.[locale]?.title||r.metadata.title||'New group'),items:[] as string[]}));
 const groups:Group[]=[
  {key:'sections',label:'Section visibility',items:sectionList.map(([id,name])=>({id,name,data:{id},localized:{}}))},
  {key:'biography',label:'Biography / profile',items:[{id:'profile',name:'Profile',data:{id:'profile',fullName:AUTHOR_PROFILE.fullName,firstName:AUTHOR_PROFILE.firstName,lastName:AUTHOR_PROFILE.lastName,shortName:AUTHOR_PROFILE.shortName,email:AUTHOR_PROFILE.email,phone:AUTHOR_PROFILE.phone,linkedinUrl:AUTHOR_PROFILE.linkedinUrl,githubUrl:AUTHOR_PROFILE.githubUrl,orcidUrl:AUTHOR_PROFILE.orcidUrl,instagramUrl:AUTHOR_PROFILE.instagramUrl,cvPath:AUTHOR_PROFILE.cvPath,portraitSrc:PORTRAIT_SRC},localized:{bio:about.bio,affiliation:'Universitas Muhammadiyah Yogyakarta'}}]},
  {key:'socials',label:'Social links & SVG icons',items:[
   entry({id:'whatsapp',label:'WhatsApp',href:'https://wa.me/'+AUTHOR_PROFILE.phone.replace(/\D/g,''),iconSrc:'/icons/whatsapp.svg'}),
   entry({id:'github',label:'GitHub',href:AUTHOR_PROFILE.githubUrl,iconSrc:'/icons/github.svg'}),
   entry({id:'orcid',label:'ORCID',href:AUTHOR_PROFILE.orcidUrl,iconSrc:'/icons/orcid.svg'}),
   entry({id:'linkedin',label:'LinkedIn',href:AUTHOR_PROFILE.linkedinUrl,iconSrc:'/icons/linkedin.svg'}),
   entry({id:'instagram',label:'Instagram',href:AUTHOR_PROFILE.instagramUrl,iconSrc:'/icons/instagram.svg'})
  ],template:{label:'',href:'',iconSrc:''}},
  {key:'biographyStats',label:'Biography stats',items:about.stats.map((v,i)=>entry({id:'stat-'+i,...v},{...v})),template:{label:'',value:''}},
  {key:'biographyPillars',label:'Biography pillars',items:about.pillars.map(v=>entry(v,{title:v.title,subtitle:v.subtitle,body:v.body,highlights:v.highlights})),template:{title:'',subtitle:'',body:'',highlights:[]}},
  {key:'skillGroups',label:'Skill categories',items:skillGroups,template:{title:'',note:'',items:[]}},
  ...[...about.skillGroups,...extraSkillGroups].map(g=>({key:'skills:'+g.id,label:'Skills · '+g.title,items:g.items.map((name,i)=>entry({id:'skill-'+i,name},{name})),template:{name:''}})),
  {key:'education',label:'Education',items:EDUCATION_MILESTONES.map(v=>{const o=t.education.timelineOverrides[v.id];const primary=t.education.primaryEntries.find(e=>e.id===v.id);const earlier=t.education.earlierEntries.find(e=>e.id===v.id);return entry(v as unknown as Obj,{...o,institution:primary?.institution||earlier?.institution||v.institution,degreeOrLevel:primary?.degree||earlier?.level||v.stage,description:primary?.description||earlier?.track||v.summary,location:primary?.locationLabel||earlier?.locationLabel||v.location});}),template:{title:'',institution:'',stage:'',date:'',period:'',location:'',locationUrl:'',locationType:'school',logoUrl:'',badgeCode:'',focus:'',honors:'',summary:'',visual:'foundation'}},
  {key:'publications',label:'Publications',items:PORTFOLIO_WORKS.filter(w=>w.category==='Publications').map(w=>entry(w as unknown as Obj,t.books.items[w.id] as unknown as Obj)),template:{category:'Publications',year:'',label:'Publication',title:'',subtitle:'',coverLines:[],topics:[],art:'sunrise',colors:{cover:'#e8dfcf',type:'#222222',spine:'#b8a894'},publisher:'',chapter:'',chapterTitle:'',excerpt:'',extendedExcerpt:[],takeaways:[],externalUrl:''}},
  {key:'experience',label:'Experience',items:experience.map(w=>entry(w as unknown as Obj,(t.books.items[w.id]||{}) as unknown as Obj)),template:{category:'Monographs',year:'',label:'Experience',title:'',subtitle:'',coverLines:[],topics:[],art:'path',colors:{cover:'#e8dfcf',type:'#222222',spine:'#b8a894'},publisher:'',chapter:'',chapterTitle:'',excerpt:'',extendedExcerpt:[],takeaways:[],externalUrl:''}},
  {key:'projects',label:'Project development',items:PROJECT_DEVELOPMENTS.map(p=>entry(p as unknown as Obj,{description:t.books.groups.projects[p.id]?.description||p.description,title:p.title,linkLabel:p.linkLabel||'',iconSrc:''})),template:{title:'',description:'',url:'',year:'',tags:[],linkLabel:'',iconSrc:''}},
  {key:'certificates',label:'Certificates',items:CERTIFICATES.map(c=>entry(c as unknown as Obj,(t.certificates.items[c.id]||{}) as unknown as Obj)),template:{officialTitle:'',issuer:'',year:'',issuedDate:'',score:'',certificateNo:'',category:'credential',previewSrc:'',url:''}},
  {key:'locations',label:'Location map links',items:LOCATION_REGIONS.map(r=>entry({id:r.id,name:r.landmark.name,mapsUrl:r.landmark.mapsUrl,photoUrl:r.landmark.photoUrl},{name:r.landmark.name,regionLabel:r.landmark.regionLabel[locale],history:r.landmark.history[locale]}))},
  {key:'gallery',label:'Gallery',items:GALLERY_ARTWORKS.map(g=>entry(g as unknown as Obj,(t.gallery.plates.find(p=>p.id===g.id)||{}) as unknown as Obj)),template:{title:'',alt:'',description:'',meta:'',metaType:'location',src:'',focalX:0.5,focalY:0.5}},
 ];
 return groups;
}
function flatten(value:unknown,path:string[]=[],out:{path:string;value:string}[]=[]){
 if(typeof value==='string'){out.push({path:path.join('.'),value});return out;}
 if(!value||typeof value!=='object')return out;
 for(const [k,v] of Object.entries(value))if(!['id','__proto__','constructor','prototype'].includes(k))flatten(v,[...path,k],out);
 return out;
}
function formatKey(k:string){return k.replace(/([A-Z])/g,' $1').replace(/^./,l=>l.toUpperCase());}
function EditorField({k,value,fallback,onChange}:{k:string;value:unknown;fallback:unknown;onChange:(v:unknown)=>void}){
 const base=value??fallback;
 const type=typeof base;
 if(k==='colors'&&base&&typeof base==='object'&&!Array.isArray(base)){const colors=base as Obj;return <div className="grid grid-cols-3 gap-2">{['cover','type','spine'].map(c=><label key={c} className="text-xs">{c}<input className={input} type="color" value={String(colors[c]||'#000000')} onChange={e=>onChange({...colors,[c]:e.target.value})}/></label>)}</div>;}
 if(enumFields[k])return <select className={input} value={String(base||'')} onChange={e=>onChange(e.target.value)}>{enumFields[k].map(v=><option key={v}>{v}</option>)}</select>;
 if(type==='number')return <input className={input} type="number" step={k.startsWith('focal')?'0.01':'1'} min={k.startsWith('focal')?0:undefined} max={k.startsWith('focal')?1:undefined} value={(value??fallback) as number} onChange={e=>onChange(Number(e.target.value))}/>;
 if(Array.isArray(base))return <textarea className={input} rows={3} value={text(value??fallback)} placeholder="One item per line" onChange={e=>onChange(e.target.value.split('\n').map(v=>v.trim()).filter(Boolean))}/>;
 if(base&&typeof base==='object')return null;
 return ['bio','body','description','summary','excerpt','subtitle'].includes(k)?<textarea rows={4} className={input} value={text(value??fallback)} onChange={e=>onChange(e.target.value)}/>:<input className={input} value={text(value??fallback)} onChange={e=>onChange(e.target.value)}/>;
}
export default function PortfolioAdminPanel({experienceWorks,onSignOut,onReturn,renderLegacy}:{experienceWorks:WorkItem[];onSignOut:()=>void;onReturn:()=>void;renderLegacy:(key:string,refresh:()=>void)=>ReactNode}){
 const {language}=useLocale();const manager=usePortfolioManagement();
 const [groupKey,setGroupKey]=useState('biography'),[locale,setLocale]=useState<SupportedLanguage>(language);
 const [device,setDevice]=useState<'desktop'|'tablet'|'mobile'>('desktop');
 const [mobilePane,setMobilePane]=useState<'controls'|'preview'>('controls');
 const [previewRevision,setPreviewRevision]=useState(0);
 const [previewAnchor,setPreviewAnchor]=useState('top');
 const [frameSize,setFrameSize]=useState({width:0,height:0});
 const stageRef=useRef<HTMLDivElement|null>(null);
 useEffect(()=>{const node=stageRef.current;if(!node)return;const measure=()=>setFrameSize({width:node.clientWidth,height:node.clientHeight});measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();},[]);
 const [search,setSearch]=useState(''),[status,setStatus]=useState<'all'|PortfolioStatus>('all');
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('');
 const [editing,setEditing]=useState<{entry:Entry,row:PortfolioRow}|null>(null);
 const [translateSection,setTranslateSection]=useState('hero'),[translatePath,setTranslatePath]=useState(''),[translateValue,setTranslateValue]=useState('');
 const groups=useMemo(()=>makeCatalog(locale,experienceWorks,manager.rows),[locale,experienceWorks,manager.rows]);
 const group=groups.find(g=>g.key===groupKey)||groups[1];
 const actual=manager.rows.filter(r=>r.group_key===group.key&&r.created);
 const originals=[...group.items,...actual.filter(r=>!group.items.some(e=>e.id===r.entry_id)).map(r=>entry({...r.metadata,id:r.entry_id},r.localized?.[locale]||{}))];
 const mode=(manager.row('sort',group.key)?.metadata.mode||'default') as PortfolioSort;
 const sorted=[...originals].sort((a,b)=>{const ar=manager.row(group.key,a.id),br=manager.row(group.key,b.id);if(mode==='manual')return (ar?.sort_order??10000+originals.indexOf(a))-(br?.sort_order??10000+originals.indexOf(b));if(mode==='newest'||mode==='oldest'){const ad=Date.parse(String(ar?.sort_date||a.data.date||a.data.year||''))||0,bd=Date.parse(String(br?.sort_date||b.data.date||b.data.year||''))||0;return mode==='newest'?bd-ad:ad-bd;}if(mode==='title')return a.name.localeCompare(b.name,locale);return originals.indexOf(a)-originals.indexOf(b);});
 const displayed=sorted.filter(e=>(status==='all'||(manager.row(group.key,e.id)?.status||'visible')===status)&&(!search||e.name.toLowerCase().includes(search.toLowerCase())));
 const rowFor=(e:Entry)=>manager.row(group.key,e.id)||basePortfolioRow(group.key,e.id);
 async function commit(rows:PortfolioRow[],success:string){
  setBusy(true);setNotice('');setError('');
  try{await manager.save(rows);setNotice(success);setPreviewRevision(v=>v+1);return true;}catch(e){setError(e instanceof Error?e.message:'Save failed.');return false;}finally{setBusy(false);}
 }
 function updateRow(p:Partial<PortfolioRow>){setEditing(v=>v?{...v,row:{...v.row,...p}}:null);}
 function setField(k:string,value:unknown,localized:boolean){setEditing(v=>v?{...v,row:localized?{...v.row,localized:{...v.row.localized,[locale]:{...v.row.localized[locale],[k]:value}}}:{...v.row,metadata:{...v.row.metadata,[k]:value}}}:null);}
 function add(){if(!group.template)return;const id='custom:'+crypto.randomUUID();const data={...group.template,id};setEditing({entry:entry(data),row:{...basePortfolioRow(group.key,id),created:true,metadata:{...group.template}}});}
 async function save(){
  if(!editing)return;const row=editing.row;
  if(row.metadata.cvPath!==undefined&&row.metadata.cvPath!=='/cv'&&!String(row.metadata.cvPath).startsWith('https://')){setError('CV path must be /cv or an HTTPS document URL.');return;}
  for(const [k,v] of Object.entries(row.metadata))if(/(?:url|src|href|cvPath)$/i.test(k)&&!safePublicUrl(v)){setError(k+' must be HTTPS or a safe local path.');return;}
  if(row.created){const v={...editing.entry.data,...row.metadata,...row.localized[locale]};if(row.group_key==='education'&&(!v.date||!Number.isFinite(Date.parse(String(v.date))))){setError('Enter a valid education date (YYYY-MM-DD).');return;}if(row.group_key==='projects'&&(!String(v.url||'').startsWith('https://')||String(v.url).includes('myzainportfolio.netlify.app'))){setError('Use a valid external HTTPS project URL, not this portfolio.');return;}if(!String(v.title||v.officialTitle||v.name||v.label||'').trim()){setError('A title or name is required.');return;}if(['projects','gallery','socials'].includes(row.group_key)&&!String(v.url||v.src||v.href||'').trim()){setError('A source URL is required.');return;}}
  if(await commit([{...row,metadata:{...row.metadata,...(row.group_key==='publications'?{category:'Publications'}:row.group_key==='experience'&&row.metadata.category==='Publications'?{category:'Monographs'}:{})}}],'Portfolio content saved.'))setEditing(null);
 }
 async function move(e:Entry,delta:number){
  const list=[...sorted],i=list.findIndex(x=>x.id===e.id),j=i+delta;if(i<0||j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];
  await commit([...list.map((x,index)=>({...rowFor(x),sort_order:index})),{...basePortfolioRow('sort',group.key),metadata:{mode:'manual'}}],'Display order saved.');
 }
 const anchorFor=(key:string)=>key==='sections'||key==='biography'||key==='socials'||key==='translations'?'top':key.startsWith('skills:')||key.startsWith('biography')||key==='skillGroups'?'about':key==='projects'?'project-development':key==='publications'?'research-publications':key==='experience'?'experience-records':key==='locations'?'location':key;
 const selectGroup=(key:string)=>{setGroupKey(key);setSearch('');setEditing(null);setTranslatePath('');setStatus('all');setPreviewAnchor(key.startsWith('legacy-')?key==='legacy-experience'?'experience-records':key.slice(7):anchorFor(key));};
 const legacyLabels:Record<string,string>={'legacy-journal':'Reading & Notes Archive','legacy-comments':'Comments moderation','legacy-playlist':'Playlist manager','legacy-experience':'Experience records (legacy)'};
 const legacy=Boolean(legacyLabels[groupKey]);
 const buckets=[{label:'Website',keys:['sections','biography','biographyStats','biographyPillars','socials','locations','translations'],Icon:UserRound},{label:'Academic & professional',keys:['education','skillGroups',...groups.filter(g=>g.key.startsWith('skills:')).map(g=>g.key),'publications','experience','projects','certificates'],Icon:GraduationCap},{label:'Visual library',keys:['gallery'],Icon:GalleryHorizontal}];
 const viewportWidth={desktop:1440,tablet:768,mobile:390}[device];
 const scale=frameSize.width?Math.min(1,frameSize.width/viewportWidth):0.5;
 const previewHeight=Math.max(480,Math.floor((frameSize.height||650)/scale));
 const previewUrl='/?studioPreview=1&capture=1&lang='+encodeURIComponent(locale)+'&rev='+previewRevision+'#'+previewAnchor;
 const translationTree=TRANSLATIONS[locale] as unknown as Obj;
 const textEntries=flatten(translationTree[translateSection],[translateSection]).filter(v=>!search||v.value.toLowerCase().includes(search.toLowerCase())||v.path.toLowerCase().includes(search.toLowerCase()));
 return <div className="pa-shell" aria-labelledby="pa-title">
  <header className="pa-header"><div className="pa-brand"><span className="pa-logo"><LayoutDashboard size={23}/></span><div><p className="pa-eyebrow">DAFFA / OWNER WORKSPACE</p><h2 id="pa-title">Content studio</h2></div></div><div className="pa-header-actions"><span className="pa-verified"><ShieldCheck size={14}/> Verified owner</span><button type="button" className={btn} onClick={()=>onReturn()}><ExternalLink size={14}/> <span>Back to portfolio</span></button><button type="button" className={btn} onClick={onSignOut}>Sign out</button></div></header>
  <div className="pa-mobile-switch" role="tablist" aria-label="Studio workspace"><button role="tab" aria-selected={mobilePane==='controls'} onClick={()=>setMobilePane('controls')}>Edit content</button><button role="tab" aria-selected={mobilePane==='preview'} onClick={()=>setMobilePane('preview')}>Website preview</button></div>
  <div className={'pa-layout pa-pane-'+mobilePane}><div className="pa-controls">
    <nav className="pa-fixed-menu" aria-label="Content categories"><label><PanelsTopLeft size={17}/> <span>Workspace section</span><select aria-label="Portfolio section" value={groupKey} className={input} onChange={e=>selectGroup(e.target.value)}>{buckets.map(({label,keys})=><optgroup key={label} label={label}>{keys.map(key=>{const g=groups.find(x=>x.key===key);return g||key==='translations'?<option key={key} value={key}>{g?.label||'Translations · six languages'}</option>:null;})}</optgroup>)}<optgroup label="Specialized administration">{Object.entries(legacyLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</optgroup></select></label><div className="pa-shortcuts">{Object.entries(legacyLabels).map(([key,label])=><button key={key} type="button" aria-pressed={groupKey===key} onClick={()=>selectGroup(key)} title={label}>{key==='legacy-journal'?'Archive':key==='legacy-comments'?'Comments':key==='legacy-playlist'?'Music':'Records'}</button>)}</div></nav>
   <main className="pa-main">
    <div className="pa-page-heading"><div><p className="pa-eyebrow">CONTENT MANAGEMENT</p><h3>{legacy?legacyLabels[groupKey]:groupKey==='translations'?'Site translations':group.label}</h3><p>Edit entries, visibility and ordering. Changes sync with the website database.</p></div><span className={'pa-db '+(manager.ready?'is-ready':'')}><i/> {manager.ready?'Database connected':'Connecting'}</span></div>
    {!manager.ready&&<div className="pa-alert" role="status">{manager.error||'Loading database…'} <button className={btn} onClick={()=>void manager.reload()}><RefreshCw size={14}/> Retry</button></div>}
    {!legacy&&<><div className="pa-toolbar"><label className="pa-search"><Search size={17}/><input aria-label="Search portfolio entries" placeholder="Search entries…" value={search} onChange={e=>setSearch(e.target.value)}/></label><label className="pa-language"><Globe2 size={16}/><select aria-label="Edit language" className={input} value={locale} onChange={e=>{setLocale(e.target.value as SupportedLanguage);setEditing(null);setTranslatePath('');}}>{PORTFOLIO_LANGUAGES.map(l=><option key={l}>{l}</option>)}</select></label></div>
   {(notice||error)&&<p role={error?'alert':'status'} className={'rounded-xl border p-3 text-sm '+(error?'border-red-500/40 text-red-600':'border-green-500/40 text-green-600')}>{error||notice}</p>}
   {groupKey==='translations'?<div className="space-y-3"><select className={input} value={translateSection} onChange={e=>{setTranslateSection(e.target.value);setTranslatePath('');setPreviewAnchor(e.target.value==='map'?'location':e.target.value==='nav'||e.target.value==='controls'?'top':e.target.value);}}>{allowedSections.filter(s=>translationTree[s]).map(s=><option key={s}>{s}</option>)}</select><p className="text-xs text-[var(--text-muted)]">Select an existing text field. Leaving other languages alone preserves their original content.</p>
    {translatePath&&<div className="rounded-xl border p-3 space-y-2"><p className="text-xs">{translatePath}</p><textarea className={input} rows={4} value={translateValue} onChange={e=>setTranslateValue(e.target.value)}/><button className={btn} disabled={busy||!manager.ready} onClick={()=>{if(/(?:url|src|href)$/i.test(translatePath)&&!safePublicUrl(translateValue)){setError('Enter a valid HTTPS or local URL.');return;}const old=manager.row('translations',translatePath)||basePortfolioRow('translations',translatePath);void commit([{...old,localized:{...old.localized,[locale]:{value:translateValue}}}],'Translation saved.');}}>Save text</button><button className={btn} disabled={busy} onClick={()=>{const old=manager.row('translations',translatePath)||basePortfolioRow('translations',translatePath);const localized={...old.localized};delete localized[locale];void commit([{...old,localized}],'Original text restored.');setTranslatePath('');}}>Reset</button></div>}
    <div className="max-h-80 overflow-auto rounded-xl border divide-y divide-[var(--border-line)]">{textEntries.map(v=><button type="button" key={v.path} className="block w-full p-3 text-left text-sm" onClick={()=>{setTranslatePath(v.path);setTranslateValue(String(manager.row('translations',v.path)?.localized?.[locale]?.value??v.value));}}><span className="block text-xs opacity-60">{v.path}</span><span className="line-clamp-2">{String(manager.row('translations',v.path)?.localized?.[locale]?.value??v.value)}</span></button>)}</div>
   </div>:<>
    <div className="pa-filterbar"><select aria-label="Filter entry status" className={input+' sm:w-auto'} value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option value="all">All states</option><option value="visible">Visible</option><option value="hidden">Hidden</option><option value="deleted">Trash</option></select>{group.key!=='sections'&&group.key!=='biography'&&group.key!=='locations'&&<select className={input+' sm:w-auto'} value={mode} disabled={busy||!manager.ready} onChange={e=>void commit([{...basePortfolioRow('sort',group.key),metadata:{mode:e.target.value}}],'Sort preference saved.')} aria-label="Display order">{Object.entries(sortLabels).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>}{group.template&&<button className={btn+' pa-primary'} disabled={busy||!manager.ready} onClick={add}><Plus size={14}/> Add entry</button>}<span className="pa-count">{displayed.length} entries</span></div>
    {editing&&<div className="pa-editor space-y-4"><div className="pa-editor-head"><div><p className="pa-eyebrow">ENTRY EDITOR</p><h3 className="font-semibold">{editing.row.created?'New entry':editing.entry.name}</h3></div><button className={btn} onClick={()=>setEditing(null)}><X size={14}/> Cancel</button></div><p className="text-xs opacity-70">Shared fields affect every language; localized fields affect {locale} only. Existing entries keep their original values until explicitly edited.</p>
      <div className="pa-field-grid">{Array.from(new Set([...Object.keys(editing.entry.data),...Object.keys(editing.entry.localized),...Object.keys(editing.row.metadata),...Object.keys(editing.row.localized[locale]||{})])).filter(k=>!['id','items'].includes(k)).map(k=>{const shared=sharedFields.has(k),fallback=shared?editing.entry.data[k]:editing.entry.localized[k]??editing.entry.data[k];const value=shared?editing.row.metadata[k]:editing.row.localized[locale]?.[k]??(editing.row.created?editing.row.metadata[k]:undefined);return <label key={k} className="pa-field"><span>{formatKey(k)} <small>{shared?'shared':locale}</small></span><EditorField k={k} value={value} fallback={fallback} onChange={v=>setField(k,v,!shared)}/>{((editing.row.group_key==='gallery'&&k==='src')||['portraitSrc','iconSrc','previewSrc','logoUrl','photoUrl'].includes(k))&&typeof (value??fallback)==='string'&&safePublicUrl(value??fallback)&&String(value??fallback)&&<img src={String(value??fallback)} alt="Image preview" loading="lazy" className="mt-2 max-h-40 max-w-full rounded-lg object-contain"/>}</label>})}</div>
      <div className="pa-preview"><p className="pa-eyebrow">LIVE CONTENT PREVIEW · UNSAVED</p><div>{(()=>{const v={...editing.entry.data,...editing.entry.localized,...editing.row.metadata,...editing.row.localized[locale]};const picture=v.src||v.previewSrc||v.portraitSrc||v.logoUrl||v.iconSrc||v.photoUrl;return <>{typeof picture==='string'&&picture&&safePublicUrl(picture)&&<img src={picture} loading="lazy" alt=""/>}<article><h4>{String(v.title||v.officialTitle||v.displayTitle||v.name||v.label||v.fullName||editing.entry.name)}</h4><p>{String(v.description||v.bio||v.summary||v.subtitle||v.body||v.excerpt||v.href||v.url||'Content preview updates as you edit.')}</p></article></>;})()}</div></div>
      <label className="block text-xs">Manual sort date and time<input className={input} type="datetime-local" value={editing.row.sort_date?new Date(editing.row.sort_date).toISOString().slice(0,16):''} onChange={e=>updateRow({sort_date:e.target.value?new Date(e.target.value).toISOString():null})}/></label>
      <button className={btn+' pa-primary'} disabled={busy||!manager.ready} onClick={()=>void save()}>{busy?'Saving…':'Save changes'}</button></div>}
    <div className="pa-list">{displayed.map(e=>{const r=rowFor(e),name=String(r.localized[locale]?.title||r.localized[locale]?.name||r.localized[locale]?.displayTitle||r.metadata.title||e.name),i=sorted.indexOf(e);const thumbnail=r.metadata.src||r.metadata.portraitSrc||r.metadata.previewSrc||r.metadata.iconSrc||r.metadata.logoUrl||r.metadata.photoUrl||e.data.src||e.data.previewSrc||e.data.iconSrc||e.data.logoUrl||e.data.photoUrl||e.data.portraitSrc;return <div key={e.id} className="pa-row"><span className="pa-thumb">{typeof thumbnail==='string'&&safePublicUrl(thumbnail)?<img src={thumbnail} alt="" loading="lazy"/>:<BookOpen size={19}/>}</span><div className="pa-row-title"><p>{name}</p><span className={'pa-badge state-'+r.status}>{r.status==='deleted'?'Trash':r.status==='hidden'?'Hidden':'Visible'}</span></div><div className="pa-row-actions">
      {!['sections','biography','locations'].includes(group.key)&&<><button className={btn} disabled={busy||!manager.ready||i===0} aria-label={'Move up '+name} onClick={()=>void move(e,-1)}><ArrowUp size={14}/></button><button className={btn} disabled={busy||!manager.ready||i===sorted.length-1} aria-label={'Move down '+name} onClick={()=>void move(e,1)}><ArrowDown size={14}/></button></>}
      {group.key!=='sections'&&<button className={btn} disabled={busy||!manager.ready} onClick={()=>{setEditing({entry:e,row:{...r}});setPreviewAnchor(anchorFor(group.key));}}><Pencil size={14}/> Edit</button>}
      {group.key!=='locations'&&(r.status==='deleted'?<button className={btn} disabled={busy||!manager.ready} onClick={()=>void commit([{...r,status:'visible'}],'Entry restored.')}><RotateCcw size={14}/> Restore</button>:<><button className={btn} disabled={busy||!manager.ready} onClick={()=>void commit([{...r,status:r.status==='visible'?'hidden':'visible'}],r.status==='visible'?'Entry hidden.':'Entry visible.')}>{r.status==='visible'?<><EyeOff size={14}/> Hide</>:<><Eye size={14}/> Show</>}</button>{!['sections','biography','locations'].includes(group.key)&&<button className={btn+' text-red-500'} disabled={busy||!manager.ready} onClick={()=>void commit([{...r,status:'deleted'}],'Moved to trash. You can restore it.') }><Trash2 size={14}/> Trash</button>}</>)}
    </div></div>})}{displayed.length===0&&<div className="pa-empty"><Search size={24}/><p>No matching entries</p><span>Try a different search or status filter.</span></div>}</div>
   </>}</>}{legacy&&<div className="pa-legacy">{renderLegacy(groupKey,()=>setPreviewRevision(v=>v+1))}</div>}
   </main></div>
   <aside className="pa-site-preview" aria-label="Actual website preview">
    <div className="pa-preview-toolbar"><div className="pa-window-title"><span className="pa-traffic" aria-hidden="true"><i/><i/><i/></span><div><strong>Website preview</strong><small>Saved content · actual portfolio</small></div></div><div className="pa-device-chooser" role="group" aria-label="Preview device">{([{id:'desktop',Icon:Monitor,label:'Desktop'},{id:'tablet',Icon:Tablet,label:'Tablet'},{id:'mobile',Icon:Smartphone,label:'Mobile'}] as const).map(({id,Icon,label})=><button key={id} type="button" title={label} aria-label={label+' viewport'} aria-pressed={device===id} className={device===id?'is-active':''} onClick={()=>setDevice(id)}><Icon size={17}/></button>)}</div><button type="button" className={btn} onClick={()=>setPreviewRevision(v=>v+1)} aria-label="Refresh website preview"><RefreshCw size={15}/></button></div>
    <div className="pa-preview-caption"><span>{viewportWidth}px · {editing?'Editing draft; preview shows saved changes':'Live saved content'}</span><span>{previewAnchor==='top'?'Home':previewAnchor.replaceAll('-',' ')}</span></div>
    <div className="pa-preview-stage" ref={stageRef}><div className="pa-browser-frame" style={{width:viewportWidth*scale,height:previewHeight*scale}}><iframe title="Live portfolio website preview" src={previewUrl} key={previewUrl} loading="eager" style={{width:viewportWidth,height:previewHeight,transform:'scale('+scale+')',transformOrigin:'top left'}}/></div></div>
   </aside>
  </div>
 </div>
}
