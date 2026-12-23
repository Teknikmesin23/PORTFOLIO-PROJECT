import {useEffect,useLayoutEffect,useRef,type ReactNode} from 'react';

export const MAX_VISIBLE_REPLIES=3;
const ROLL_SPEED=20; // gentle CSS pixels per second
const ACCELERATION=30;
const TURN_PAUSE_MS=650;
export default function ReplyViewport({count,paused,assistLabel,onCycleComplete,children}:{count:number;paused:boolean;assistLabel:string;onCycleComplete:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 const callback=useRef(onCycleComplete);callback.current=onCycleComplete;
 const lastInteraction=useRef(0);
 const scrollable=count>MAX_VISIBLE_REPLIES;
 const maxed=count>=MAX_VISIBLE_REPLIES;
 useLayoutEffect(()=>{
  const node=ref.current;
  if(!node||!maxed)return;
  const group=node.querySelector<HTMLElement>('[data-testid^="comment-replies-group-"]');
  if(!group)return;
  const measure=()=>{
   const cards=Array.from(group.querySelectorAll<HTMLElement>(':scope > .ea-public-comment-card'));
   if(cards.length<MAX_VISIBLE_REPLIES)return;
   // Rect distances include row gaps and margins; even the third reply is fully visible.
   const last=cards[MAX_VISIBLE_REPLIES-1];
   const height=last.getBoundingClientRect().bottom-group.getBoundingClientRect().top;
   node.style.setProperty('--ea-reply-window-height',Math.ceil(height)+'px');
  };
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  observer?.observe(group);
  for(const item of Array.from(group.children).slice(0,MAX_VISIBLE_REPLIES))observer?.observe(item);
  window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);node.style.removeProperty('--ea-reply-window-height');};
 },[maxed,count]);
 useEffect(()=>{
  const node=ref.current;
  if(!node||!scrollable||paused)return;
  let visible=false,frame:number|null=null,lastFrame=0,position=node.scrollTop,direction:1|-1=1,reportedEnd=false,velocity=0,holdUntil=performance.now()+850;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const notifyEnd=()=>{if(!reportedEnd){reportedEnd=true;callback.current();}};
  const cancel=()=>{if(frame!==null)window.cancelAnimationFrame(frame);frame=null;lastFrame=0;velocity=0;holdUntil=performance.now()+600;};
  const schedule=()=>{if(frame===null&&visible&&!document.hidden&&!reduced.matches)frame=window.requestAnimationFrame(advance);};
  function advance(now:number){
   frame=null;
   if(!visible||document.hidden||reduced.matches){lastFrame=0;return;}
   const elapsed=lastFrame?Math.min((now-lastFrame)/1000,.05):0;
   lastFrame=now;
   // Manual use always wins; afterwards accelerate from rest instead of jumping.
   if(node.contains(document.activeElement)||Date.now()-lastInteraction.current<6500){
    position=node.scrollTop;velocity=0;holdUntil=now+450;schedule();return;
   }
   const max=Math.max(0,node.scrollHeight-node.clientHeight);
   if(max<=2){notifyEnd();velocity=0;schedule();return;}
   if(Math.abs(node.scrollTop-position)>3){position=node.scrollTop;velocity=0;holdUntil=now+450;}
   position=Math.max(0,Math.min(max,position));
   if(now<holdUntil){schedule();return;}
   const remaining=Math.max(0,direction===1?max-position:position);
   if(remaining<=.45){
    position=direction===1?max:0;
    if(direction===1)notifyEnd();
    direction=direction===1?-1:1;
    velocity=0;holdUntil=now+TURN_PAUSE_MS;node.scrollTop=position;schedule();return;
   }
   // Smooth acceleration and natural braking at both ends, with no reset jump.
   const targetVelocity=Math.min(ROLL_SPEED,Math.sqrt(2*ACCELERATION*remaining));
   const accel=ACCELERATION*elapsed;
   velocity=velocity<targetVelocity?Math.min(targetVelocity,velocity+accel):Math.max(targetVelocity,velocity-accel);
   const move=Math.min(remaining,velocity*elapsed);
   position+=direction*move;
   node.scrollTop=position;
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
 return <div ref={ref} className="ea-reply-viewport" data-scrollable={scrollable?"true":"false"} data-maxed={maxed?"true":"false"} data-no-swipe="true" tabIndex={maxed?0:undefined} role={maxed?"region":undefined} aria-label={maxed?count+' '+assistLabel:undefined}>{children}</div>;
}
