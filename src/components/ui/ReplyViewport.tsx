import {useEffect,useRef,type ReactNode} from 'react';

const SCROLL_INTERVAL=4200;
export default function ReplyViewport({count,paused,assistLabel,onCycleComplete,children}:{count:number;paused:boolean;assistLabel:string;onCycleComplete:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 const callback=useRef(onCycleComplete);callback.current=onCycleComplete;
 const lastInteraction=useRef(0);
 const isHover=useRef(false);
 const scrollable=count>2;
 useEffect(()=>{
  const node=ref.current;
  if(!node||!scrollable)return;
  const group=node.querySelector<HTMLElement>('[data-testid^="comment-replies-group-"]');
  if(!group)return;
  const measure=()=>{
   const cards=Array.from(group.querySelectorAll<HTMLElement>(':scope > .ea-public-comment-card'));
   if(cards.length<2)return;
   const gap=parseFloat(getComputedStyle(group).rowGap)||12;
   const height=cards[0].getBoundingClientRect().height+cards[1].getBoundingClientRect().height+gap+13;
   node.style.setProperty('--ea-reply-window-height',Math.ceil(height)+'px');
  };
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  observer?.observe(group);
  for(const item of Array.from(group.children).slice(0,2))observer?.observe(item);
  window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);node.style.removeProperty('--ea-reply-window-height');};
 },[scrollable,count]);
 useEffect(()=>{
  const node=ref.current;
  if(!node||!scrollable||paused)return;
  let visible=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const observe=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);},{threshold:0.12});
  if(observe)observe.observe(node);else visible=true;
  const enter=(e:PointerEvent)=>{if(e.pointerType==='mouse')isHover.current=true;};
  const leave=()=>{isHover.current=false;};
  const interact=()=>{lastInteraction.current=Date.now();};
  node.addEventListener('pointerenter',enter);node.addEventListener('pointerleave',leave);
  node.addEventListener('wheel',interact,{passive:true});node.addEventListener('touchstart',interact,{passive:true});node.addEventListener('pointerdown',interact,{passive:true});node.addEventListener('keydown',interact);
  const advance=()=>{
   if(!visible||document.hidden||reduced.matches||isHover.current||(window.matchMedia('(hover:hover)').matches&&node.matches(':hover'))||node.contains(document.activeElement)||Date.now()-lastInteraction.current<9000)return;
   const max=node.scrollHeight-node.clientHeight;
   if(max<=2){callback.current();return;}
   if(node.scrollTop>=max-3){callback.current();node.scrollTo({top:0,behavior:'smooth'});return;}
   const top=node.getBoundingClientRect().top;
   const padding=parseFloat(getComputedStyle(node).paddingTop)||0;
   const next=Array.from(node.querySelectorAll<HTMLElement>('.ea-public-comment-card')).map(card=>card.getBoundingClientRect().top-top+node.scrollTop-padding).find(y=>y>node.scrollTop+8);
   // Long individual replies also progress in view-sized steps rather than jumping past text.
   const target=Math.min(max,node.scrollTop+node.clientHeight*.82,next??max);
   node.scrollTo({top:target,behavior:'smooth'});
  };
  // A manual scroll to the end counts as reading the thread.
  const onScroll=()=>{if(node.scrollHeight-node.clientHeight>2&&node.scrollTop>=node.scrollHeight-node.clientHeight-3)callback.current();};
  node.addEventListener('scroll',onScroll,{passive:true});
  const timer=window.setInterval(advance,SCROLL_INTERVAL);
  return()=>{window.clearInterval(timer);observe?.disconnect();node.removeEventListener('pointerenter',enter);node.removeEventListener('pointerleave',leave);node.removeEventListener('wheel',interact);node.removeEventListener('touchstart',interact);node.removeEventListener('pointerdown',interact);node.removeEventListener('keydown',interact);node.removeEventListener('scroll',onScroll);isHover.current=false;};
 },[scrollable,paused]);
 return <div ref={ref} className="ea-reply-viewport" data-scrollable={scrollable?"true":"false"} data-no-swipe="true" tabIndex={scrollable?0:undefined} role={scrollable?"region":undefined} aria-label={scrollable?count+' '+assistLabel:undefined}>{children}</div>;
}
