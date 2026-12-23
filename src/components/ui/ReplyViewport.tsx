import {useEffect,useRef,type ReactNode} from 'react';

export const MAX_VISIBLE_REPLIES=3;
const ROLL_SPEED=28; // CSS pixels per second, never jump between cards
export default function ReplyViewport({count,paused,assistLabel,onCycleComplete,children}:{count:number;paused:boolean;assistLabel:string;onCycleComplete:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 const callback=useRef(onCycleComplete);callback.current=onCycleComplete;
 const lastInteraction=useRef(0);
 const scrollable=count>MAX_VISIBLE_REPLIES;
 useEffect(()=>{
  const node=ref.current;
  if(!node||!scrollable)return;
  const group=node.querySelector<HTMLElement>('[data-testid^="comment-replies-group-"]');
  if(!group)return;
  const measure=()=>{
   const cards=Array.from(group.querySelectorAll<HTMLElement>(':scope > .ea-public-comment-card'));
   if(cards.length<MAX_VISIBLE_REPLIES)return;
   const gap=parseFloat(getComputedStyle(group).rowGap)||12;
   const height=cards.slice(0,MAX_VISIBLE_REPLIES).reduce((sum,card)=>sum+card.getBoundingClientRect().height,0)+gap*(MAX_VISIBLE_REPLIES-1)+13;
   node.style.setProperty('--ea-reply-window-height',Math.ceil(height)+'px');
  };
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  observer?.observe(group);
  for(const item of Array.from(group.children).slice(0,MAX_VISIBLE_REPLIES))observer?.observe(item);
  window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);node.style.removeProperty('--ea-reply-window-height');};
 },[scrollable,count]);
 useEffect(()=>{
  const node=ref.current;
  if(!node||!scrollable||paused)return;
  let visible=false,frame:number|null=null,lastFrame=0,position=node.scrollTop,direction:1|-1=1,reportedEnd=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const notifyEnd=()=>{if(!reportedEnd){reportedEnd=true;callback.current();}};
  const cancel=()=>{if(frame!==null)window.cancelAnimationFrame(frame);frame=null;lastFrame=0;};
  const schedule=()=>{if(frame===null&&visible&&!document.hidden&&!reduced.matches)frame=window.requestAnimationFrame(advance);};
  function advance(now:number){
   frame=null;
   if(!visible||document.hidden||reduced.matches){lastFrame=0;return;}
   const elapsed=lastFrame?Math.min((now-lastFrame)/1000,.05):0;
   lastFrame=now;
   // Manual use always wins. Hover alone does not stop this rolling display.
   if(node.contains(document.activeElement)||Date.now()-lastInteraction.current<6500){
    position=node.scrollTop;schedule();return;
   }
   const max=Math.max(0,node.scrollHeight-node.clientHeight);
   if(max<=2){notifyEnd();schedule();return;}
   if(Math.abs(node.scrollTop-position)>3)position=node.scrollTop;
   const remaining=direction===1?max-position:position;
   const pace=ROLL_SPEED*(.55+.45*Math.min(1,Math.max(0,remaining)/28));
   position+=direction*pace*elapsed;
   if(position>=max){position=max;direction=-1;notifyEnd();}
   else if(position<=0){position=0;direction=1;}
   // Preserve fractional distance across frames; assigning integer scroll positions
   // avoids browser rounding preventing a slow roll from progressing.
   node.scrollTop=Math.round(position);
   schedule();
  }
  const observe=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
   visible=entries.some(e=>e.isIntersecting);if(visible)schedule();else cancel();
  },{threshold:.12});
  if(observe)observe.observe(node);else{visible=true;schedule();}
  const interact=()=>{lastInteraction.current=Date.now();position=node.scrollTop;};
  const visibility=()=>{if(document.hidden||reduced.matches)cancel();else schedule();};
  node.addEventListener('wheel',interact,{passive:true});node.addEventListener('touchstart',interact,{passive:true});node.addEventListener('pointerdown',interact,{passive:true});node.addEventListener('keydown',interact);
  const onScroll=()=>{if(node.scrollHeight-node.clientHeight>2&&node.scrollTop>=node.scrollHeight-node.clientHeight-2)notifyEnd();};
  node.addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',visibility);
  return()=>{cancel();observe?.disconnect();node.removeEventListener('wheel',interact);node.removeEventListener('touchstart',interact);node.removeEventListener('pointerdown',interact);node.removeEventListener('keydown',interact);node.removeEventListener('scroll',onScroll);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',visibility);};
 },[scrollable,paused,count]);
 return <div ref={ref} className="ea-reply-viewport" data-scrollable={scrollable?"true":"false"} data-no-swipe="true" tabIndex={scrollable?0:undefined} role={scrollable?"region":undefined} aria-label={scrollable?count+' '+assistLabel:undefined}>{children}</div>;
}
