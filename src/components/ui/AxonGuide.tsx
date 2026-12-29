import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {useMotionValue} from 'framer-motion'
import {ChevronDown,RotateCcw,Volume2,VolumeX,BookOpen,MessageCircle,Mail,ArrowRight} from 'lucide-react'
import {AXON_SECTIONS,axonLanguage,axonLabels} from '@/src/data/axonGuide'
import catalogJson from '@/src/data/axonNarrationCatalog.json'
import manifestJson from '@/src/data/axonAudioManifest.json'
import voiceProfiles from '@/src/data/axonVoiceProfiles.json'
import speechLevels from '@/src/data/axonSpeechLevels.json'
import samVersions from '@/src/data/axonSamVersions.json'
import {AXON_DETAIL_EVENT,type AxonDetail} from '@/src/utils/axonEvents'
const OrbGuideRobot=lazy(()=>import('./OrbGuideRobot'))
type Script={title:string;text:string}
const catalog=catalogJson as Record<string,Record<string,Script>>
const audioManifest=manifestJson as Record<string,Record<string,number>>
const envelopes=speechLevels.clips as Record<string,Record<string,string>>
const samAudioVersions=samVersions as Record<string,Record<string,string>>
const retryVoiceLabels:Record<string,string>={id:'Coba lagi',en:'Retry voice','zh-CN':'重试语音',ja:'音声を再試行',ko:'음성 다시 시도',ru:'Повторить попытку'}
const css=`
.axon-guide{--axon-size:var(--axon-orb-size,90px);--axon-card-offset:max(0px,calc(max(var(--ea-gutter,clamp(20px,3.4vw,52px)),(100vw - var(--ea-max-w,1400px))/2) - max(6px,env(safe-area-inset-right))));position:fixed;left:auto;right:max(6px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));z-index:45;width:var(--axon-size);display:flex;flex-direction:column;align-items:center;gap:0;pointer-events:none;transition:opacity .25s ease,visibility .25s ease;animation:axon-appear .35s ease-out both}
.axon-guide>*{pointer-events:auto}
.axon-guide[data-modal=true]{z-index:115}.axon-guide[data-rolling=true]{opacity:0;visibility:hidden;animation-play-state:paused}.axon-guide[data-rolling=true]>*{pointer-events:none}.axon-robot-shell{transform:translateY(0)}
.axon-projector{position:absolute;right:var(--axon-card-offset,0px);bottom:0;width:min(320px,calc(100vw - 32px));height:calc(100% + 7px);pointer-events:none!important;z-index:1;overflow:visible;animation:axon-project .45s ease-out both}
/* Feather the projected rays without moving their geometry or eye anchors. */
.axon-projector [data-beam]{filter:blur(3.5px);opacity:.78}
.dark .axon-projector [data-beam],[data-theme="dark"] .axon-projector [data-beam]{opacity:.95}
.axon-card{position:absolute;bottom:calc(100% + 7px);right:var(--axon-card-offset,0px);width:min(320px,calc(100vw - 32px));border:1px solid #fffdf9;background:linear-gradient(145deg,rgba(255,253,248,.96),rgba(245,237,225,.93));color:#231c17;border-radius:20px;padding:16px;box-shadow:inset 0 1px 0 #fff;clip-path:inset(0 round 20px);backdrop-filter:blur(16px) saturate(145%);-webkit-backdrop-filter:blur(16px) saturate(145%);overflow:hidden;z-index:2;transform-origin:50% 100%;animation:axon-holo-appear .55s cubic-bezier(.2,.8,.2,1) both}
.axon-card::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:0;pointer-events:none;background:linear-gradient(155deg,#ffffff70,transparent 39%,transparent 82%,#ffb68b18)}
.dark .axon-card,[data-theme="dark"] .axon-card{background:linear-gradient(145deg,rgba(48,41,35,.95),rgba(28,27,29,.94));color:#fff9f0;border-color:#ffffff35;box-shadow:inset 0 1px 0 #ffffff25}
.axon-card::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;background:linear-gradient(0deg,transparent 0 40%,#ffba7130 47%,#ffe5bdbb 50%,#ffba7130 52%,transparent 61%);transform:translateY(-100%);animation:axon-panel-scan .95s .08s ease-out both}
.axon-card>*{position:relative;z-index:1}
.axon-guide[data-projecting=true] .axon-robot-shell{filter:drop-shadow(0 6px 11px #ff842c44)}
/* Freeze the projection anchors, retaining speech-driven arm and mouth transforms. */
.axon-guide[data-projecting=true],.axon-guide[data-projecting=true] .orb-guide-robot>div,.axon-guide[data-projecting=true] .orb-guide-robot>div>div,.axon-guide[data-projecting=true] .orb-guide-robot g:has(>[data-axon-eye]),.axon-guide[data-projecting=true] .orb-guide-robot [data-axon-eye]{transform:none!important;transition:none!important}
.axon-heading{display:flex;align-items:center;gap:7px;min-width:0}.axon-status{width:8px;height:8px;border-radius:50%;background:#ff842c;flex:none}.axon-speaking .axon-status{animation:axon-pulse 1.1s ease-in-out infinite}
.axon-heading b{font:800 12px/1.2 'Inter',sans-serif;letter-spacing:.13em}.axon-heading small{font-size:11px;color:var(--text-muted,#63564c);margin-right:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.axon-card p{font:400 13px/1.55 'Figtree',system-ui,sans-serif;margin:10px 0 12px;max-height:160px;overflow:auto;overscroll-behavior:contain}
.axon-controls{display:flex;align-items:center;flex-wrap:wrap;gap:6px}.axon-controls button,.axon-controls a,.axon-collapse{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #b9a99b66;border-radius:999px;padding:7px 9px;font:600 11px/1.15 'Figtree',system-ui,sans-serif;color:inherit;background:#ffffff65;cursor:pointer;min-height:32px;text-decoration:none}
.dark .axon-controls button,.dark .axon-collapse,[data-theme="dark"] .axon-controls button,[data-theme="dark"] .axon-collapse{background:#ffffff12;border-color:#ffffff35}.axon-collapse{padding:4px;min-height:26px;width:26px;flex:none}.axon-controls a{background:var(--accent);color:#fff;border-color:transparent}.axon-robot-shell{position:relative;width:var(--axon-size);height:calc(var(--axon-size)*.94);transition:transform .35s ease;filter:drop-shadow(0 10px 12px #17121022);cursor:pointer}
.axon-robot-shell.axon-rolling{transform:rotate(-3deg)}.axon-robot-shell .orb-guide-robot{height:100%;max-width:none!important;width:100%;aspect-ratio:auto}.axon-voice-needed{border-color:#ff842c!important;color:var(--accent-text,var(--accent))!important}
@keyframes axon-project{from{opacity:0}to{opacity:1}}
@keyframes axon-beam-scan{from{transform:translateY(10px)}to{transform:translateY(-16px)}}
@keyframes axon-holo-appear{from{opacity:0;transform:scale(.96,.94)}to{opacity:1;transform:scale(1)}}
@keyframes axon-panel-scan{from{opacity:1;transform:translateY(-100%)}to{opacity:0;transform:translateY(100%)}}
@keyframes axon-pulse{50%{opacity:.35;transform:scale(1.25)}}@keyframes axon-appear{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:1000px){.axon-card,.axon-projector{width:min(260px,calc(100vw - 32px))}}
@media(prefers-reduced-motion:reduce){.axon-guide,.axon-card,.axon-status,.axon-projector,.axon-projector::before,.axon-card::after{animation:none!important;transition:none!important}.axon-card::after{display:none}.axon-robot-shell{transition:none}}
`
const anchorList=[...AXON_SECTIONS,'about-bio','core-practice','skills'] as const
function anchorElement(id:string){return id==='about-bio'||id==='core-practice'?document.querySelector<HTMLElement>(`[data-testid="${id}"]`):document.getElementById(id)}

export default function AxonGuide({language,fullName:_fullName}:{language:string;fullName:string}) {
 const lang=axonLanguage(language),labels=axonLabels[lang],profile=voiceProfiles[lang],guideName=profile.name
 const [section,setSection]=useState<string|null>(null),[detail,setDetail]=useState<AxonDetail|null>(null)
 const [rolling,setRolling]=useState(false),[speaking,setSpeaking]=useState(false),[muted,setMuted]=useState(false),[needsInteraction,setNeedsInteraction]=useState(false)
 const [voiceError,setVoiceError]=useState(false)
 const [collapsed,setCollapsed]=useState(true)
 const speechLevel=useMotionValue(0)
 const [spokenKey,setSpokenKey]=useState<string|null>(null)
 const root=useRef<HTMLElement|null>(null),active=useRef<string|null>(null),activeDetail=useRef<AxonDetail|null>(null),previous=useRef<string|null>(null)
 const visited=useRef(new Set<string>()),audio=useRef<HTMLAudioElement|null>(null)
 const serial=useRef(0),speechAllowed=useRef(false),mutedRef=useRef(false),mounted=useRef(true)
 const introDone=useRef(new Set<string>()),activeClip=useRef<string|null>(null)
 const playing=useRef(false),queued=useRef<string|null>(null),resumePending=useRef(false),playLatest=useRef<(key:string,force?:boolean,explicit?:boolean)=>void>(()=>{})
 const stop=useCallback(()=>{
  serial.current++;playing.current=false;activeClip.current=null;queued.current=null
  if(audio.current){const current=audio.current;audio.current=null;current.pause();current.removeAttribute('src');current.load()}
  speechLevel.set(0);setSpokenKey(null);setSpeaking(false)
 },[speechLevel])
 const play=useCallback((key:string,force=false,explicit=false)=>{
  if(mutedRef.current)return
  if(document.hidden){resumePending.current=true;setNeedsInteraction(true);speechAllowed.current=false;return}
  const entry=catalog[lang]?.[key]
  const custom=activeDetail.current?.id===key?activeDetail.current:null
  const content=entry?.text||[custom?.title,custom?.text].filter(Boolean).join('. ')
  if(!content)return
  // The greeting runs once before any new section or detail, even after a fast scroll.
  if(!explicit&&key!=='section-about'&&!introDone.current.has(lang)){
    if(playing.current&&activeClip.current==='section-about'){queued.current=key;return}
    playLatest.current('section-about',true);queued.current=key;return
  }
  const identity=lang+':'+key
  if(!force&&visited.current.has(identity))return
  if(!force&&playing.current){queued.current=key;return}
  stop();playing.current=true;activeClip.current=key
  const token=serial.current
  const valid=()=>mounted.current&&serial.current===token
  const began=()=>{if(!valid())return;visited.current.add(identity);if(explicit&&key!=='section-about')introDone.current.add(lang);resumePending.current=false;speechAllowed.current=true;setVoiceError(false);setNeedsInteraction(false);setSpokenKey(key);setSpeaking(true)}
  const ended=()=>{if(!valid())return;playing.current=false;activeClip.current=null;if(key==='section-about')introDone.current.add(lang);speechLevel.set(0);setSpokenKey(null);setSpeaking(false);const next=queued.current;queued.current=null;if(next&&(next===activeDetail.current?.id||next===active.current))playLatest.current(next)}
  const blocked=(interaction:boolean)=>{if(valid()){stop();setVoiceError(!interaction);setNeedsInteraction(interaction);if(interaction)speechAllowed.current=false}}
  const playAsset=()=>{
    if(!valid())return
    if(!audioManifest[lang]?.[key]){blocked(false);return}
    const clip=new Audio(`/axon-audio/${lang}/${encodeURIComponent(key)}.mp3${samAudioVersions[lang]?.[key]?"?v="+samAudioVersions[lang][key]:""}`)
    audio.current=clip
    clip.preload='auto'
    clip.onplaying=began;clip.onended=ended;clip.onerror=()=>blocked(false)
    void clip.play().catch(error=>blocked(error?.name==='NotAllowedError'))
  }
  playAsset()
 },[lang,stop,speechLevel])
 playLatest.current=play
 useEffect(()=>{
   if(!speaking||!spokenKey||rolling){speechLevel.set(0);return}
   const encoded=envelopes[lang]?.[spokenKey]
   if(!encoded)return
   const levels=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   let frame=0,last=-1
   const update=()=>{
      const current=audio.current
      if(current&&!current.paused){const n=Math.floor(current.currentTime*speechLevels.rate);if(n!==last){last=n;speechLevel.set((levels[Math.min(n,levels.length-1)]||0)/100)}}
      else speechLevel.set(0)
      frame=requestAnimationFrame(update)
   }
   frame=requestAnimationFrame(update)
   return()=>{cancelAnimationFrame(frame);speechLevel.set(0)}
 },[speaking,spokenKey,rolling,lang,speechLevel])
 useEffect(()=>{
  mounted.current=true
  let frame=0,attention=0,settle=0
  const measure=()=>{
   frame=0
   const points=anchorList.flatMap(id=>{const el=anchorElement(id);return el?[{id:'section-'+id,top:el.getBoundingClientRect().top}]:[]}).sort((a,b)=>a.top-b.top)
   const threshold=window.innerHeight*.38
   let index=-1;for(let i=0;i<points.length;i++)if(points[i].top<=threshold)index=i
   const next=index>=0?points[index].id:null
   if(next!==active.current){
    active.current=next;setSection(next)
    if(activeDetail.current&&!activeDetail.current.modal){activeDetail.current=null;setDetail(null)}
    if(!next&&!activeDetail.current){stop();previous.current=null}
   }

  }
  const onScroll=()=>{
   if(!frame)frame=requestAnimationFrame(measure)
   if(active.current)setRolling(true)
   if(activeDetail.current?.modal){window.clearTimeout(settle);settle=window.setTimeout(()=>setRolling(false),400);return}
   window.clearTimeout(settle);settle=window.setTimeout(()=>setRolling(false),400)
   window.clearTimeout(attention);attention=window.setTimeout(()=>{
    if(activeDetail.current)return
    const id=active.current;if(id&&id!==previous.current){previous.current=id;setCollapsed(true);play(id)}
   },650)
  }
  const onDetail=(e:Event)=>{
   const item=(e as CustomEvent<AxonDetail&{close?:boolean}>).detail
   if(!item)return
   if(item.close){if(activeDetail.current?.id===item.id){activeDetail.current=null;setDetail(null);stop();previous.current=active.current;setCollapsed(true)};return}
   if(!catalog[lang]?.[item.id]&&!item.text)return
   window.clearTimeout(attention);activeDetail.current=item;setDetail(item);setCollapsed(true);setRolling(false);play(item.id,true)
  }
  const onInteraction=(e:PointerEvent|KeyboardEvent)=>{
    const id=activeDetail.current?.id||active.current||'section-about'
    if(!id||mutedRef.current||speechAllowed.current||(e.target instanceof Element&&e.target.closest('.axon-guide')))return
    play(id,true,resumePending.current)
  }
  const onVisibility=()=>{
   if(document.hidden){resumePending.current=playing.current&&!mutedRef.current;stop();if(resumePending.current){speechAllowed.current=false;setNeedsInteraction(true)}}
   else{measure();previous.current=active.current;setRolling(false)}
  }
  measure();if(active.current){previous.current=active.current;play(active.current)}else if(!introDone.current.has(lang)){play('section-about')}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll)
  window.addEventListener('pointerdown',onInteraction,{passive:true});window.addEventListener('keydown',onInteraction)
  window.addEventListener(AXON_DETAIL_EVENT,onDetail);document.addEventListener('visibilitychange',onVisibility)
  return()=>{mounted.current=false;cancelAnimationFrame(frame);window.clearTimeout(attention);window.clearTimeout(settle);window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);window.removeEventListener('pointerdown',onInteraction);window.removeEventListener('keydown',onInteraction);window.removeEventListener(AXON_DETAIL_EVENT,onDetail);document.removeEventListener('visibilitychange',onVisibility);stop()}
 },[lang,play,stop])
 useEffect(()=>{
   if(collapsed||rolling)return
   let frame=0,last=-100
   const update=(now:number)=>{
     if(now-last>50){
       last=now
       const svg=root.current?.querySelector<SVGSVGElement>('.axon-projector')
       if(svg){
         const rail=document.querySelector<HTMLElement>('.ea-nav')
         const guide=root.current
         if(rail&&guide){
           const offset=Math.max(0,guide.getBoundingClientRect().right-rail.getBoundingClientRect().right)
           const value=offset.toFixed(2)+'px'
           if(guide.style.getPropertyValue('--axon-card-offset')!==value)guide.style.setProperty('--axon-card-offset',value)
         }
         const box=svg.getBoundingClientRect()
         if(box.width&&box.height){
           svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`)
           for(const [index,side] of ['left','right'].entries()){
             const eye=root.current?.querySelector<SVGRectElement>(`[data-axon-eye="${side}"]`)
             const ray=svg.querySelector<SVGPolygonElement>(`[data-beam="${side}"]`)
             if(eye&&ray){
               const r=eye.getBoundingClientRect(),x=r.left+r.width/2-box.left,y=r.top+r.height/2-box.top
               const from=index===0?0:box.width*.47,to=index===0?box.width*.53:box.width
               ray.setAttribute('points',`${from},0 ${to},0 ${x+1.3},${y} ${x-1.3},${y}`)
             }
           }
         }
       }
     }
     frame=requestAnimationFrame(update)
   }
   frame=requestAnimationFrame(update)
   return()=>cancelAnimationFrame(frame)
 },[collapsed,rolling,section,detail])
 const key=(speaking?spokenKey:null)||detail?.id||section
 const script=key?catalog[lang]?.[key]:null
 if(!section&&!detail)return null // hero audio only; no visible robot or hologram
 if(!key||(!script&&!detail?.text))return null
 const line=script?.text||[detail?.title,detail?.text].filter(Boolean).join('. ')
 const selectedKey=detail?.id||section||key
 const retryVoice=()=>{mutedRef.current=false;setMuted(false);play(selectedKey,true,true)}
 const toggleVoice=()=>{const next=!mutedRef.current&&!needsInteraction&&!voiceError;mutedRef.current=next;setMuted(next);if(next)stop();else retryVoice()}
 const voiceLabel=voiceError?retryVoiceLabels[lang]:(muted||needsInteraction?labels.enable:labels.mute)
 const target=key==='section-journal'?{href:"/books/ceritaku-belum-selesai",label:labels.read,Icon:BookOpen}:key==='section-comments'||key==='section-footer'?{href:'#comments',label:labels.comment,Icon:MessageCircle}:key==='section-contact'?{href:'#contact',label:labels.contact,Icon:Mail}:null
 const guide=<aside ref={root} className={`axon-guide ${speaking?'axon-speaking':''}`} aria-label={guideName} data-testid="axon-guide" data-section={section||''} data-narration={key} data-modal={Boolean(detail?.modal)} data-rolling={rolling} data-projecting={!collapsed} onClick={e=>e.stopPropagation()}>
   <style>{css}</style>
   {!collapsed&&<svg className="axon-projector" data-testid="axon-eye-projection" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="axon-eye-ray" x1="0%" y1="100%" x2="0%" y2="0%"><stop offset="0" stopColor="#ffb48b" stopOpacity=".52"/><stop offset=".35" stopColor="#ffcaa7" stopOpacity=".18"/><stop offset="1" stopColor="#ffbe91" stopOpacity=".08"/></linearGradient></defs><polygon data-beam="left" fill="url(#axon-eye-ray)"/><polygon data-beam="right" fill="url(#axon-eye-ray)"/></svg>}
   {!collapsed&&<div className="axon-card" key={key}>
    <div className="axon-heading"><span className="axon-status"/><b>{guideName}</b><small>{script?.title||labels.label}</small><button className="axon-collapse" aria-label={labels.minimize} onClick={()=>setCollapsed(true)}><ChevronDown size={15}/></button></div>
    <p aria-live="polite">{line}</p>
    <div className="axon-controls">
     <button className={needsInteraction||voiceError?'axon-voice-needed':''} onClick={toggleVoice} aria-label={voiceLabel}>{muted||needsInteraction||voiceError?<VolumeX size={14}/>:<Volume2 size={14}/>} {voiceLabel}</button>
     <button onClick={retryVoice}><RotateCcw size={13}/>{labels.replay}</button>
     {target&&<a href={target.href}><target.Icon size={13}/>{target.label}<ArrowRight size={12}/></a>}
     {key==='section-footer'&&<a href="#contact"><Mail size={13}/>{labels.contact}</a>}
    </div>
   </div>}
   <div className={`axon-robot-shell ${rolling?'axon-rolling':''}`}>
    <Suspense fallback={<div style={{width:'100%',textAlign:'center',paddingTop:30}}>{guideName}</div>}>
     <OrbGuideRobot label={collapsed?labels.show:labels.minimize} name={guideName} female={profile.gender==="female"} open={!collapsed} speaking={speaking} speechLevel={speechLevel} onOpenChange={v=>{setCollapsed(!v);if(v&&!speechAllowed.current&&!mutedRef.current)play(selectedKey,true,resumePending.current)}}/>
    </Suspense>
   </div>
 </aside>
 return detail?.host?.isConnected?createPortal(guide,detail.host):guide
}
