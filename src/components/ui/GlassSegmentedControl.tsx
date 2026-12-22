import {useEffect,useLayoutEffect,useRef,useState,type KeyboardEvent,type PointerEvent,type ReactNode} from 'react';

type Item={id:string;label:ReactNode;ariaLabel?:string};
type Props={items:Item[];value:string;onChange:(id:string)=>void;ariaLabel:string;className?:string};
/** An accessible segmented switch: preview while sliding, commit only on release. */
export default function GlassSegmentedControl({items,value,onChange,ariaLabel,className=''}:Props){
 const root=useRef<HTMLDivElement>(null);
 const drag=useRef<{pointerId:number;started:string;moved:boolean;x:number}|null>(null);
 const [hovered,setHovered]=useState<string|null>(null),[bubble,setBubble]=useState({x:0,y:0,w:0,h:0});
 const displayed=hovered||value;
 const buttons=()=>Array.from(root.current?.querySelectorAll<HTMLButtonElement>('button[data-segment]')||[]);
 const measure=()=>{const button=buttons().find(b=>b.dataset.segment===displayed);if(button)setBubble(prev=>{const next={x:button.offsetLeft,y:button.offsetTop,w:button.offsetWidth,h:button.offsetHeight};return prev.x===next.x&&prev.y===next.y&&prev.w===next.w&&prev.h===next.h?prev:next;});};
 useLayoutEffect(()=>{measure();},[displayed,items.length]);
 useEffect(()=>{if(!root.current)return;const observer=new ResizeObserver(measure);observer.observe(root.current);buttons().forEach(b=>observer.observe(b));return()=>observer.disconnect();},[displayed,items.length]);
 const nearest=(x:number,y:number)=>{let best:HTMLButtonElement|undefined,distance=Infinity;for(const b of buttons()){const r=b.getBoundingClientRect(),d=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(d<distance){best=b;distance=d;}}return best?.dataset.segment||null;};
 const start=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0||!e.isPrimary)return;const b=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-segment]');if(!b?.dataset.segment)return;drag.current={pointerId:e.pointerId,started:b.dataset.segment,moved:false,x:e.clientX};e.currentTarget.setPointerCapture(e.pointerId);setHovered(b.dataset.segment);};
 const move=(e:PointerEvent<HTMLDivElement>)=>{if(!drag.current||drag.current.pointerId!==e.pointerId)return;if(Math.abs(e.clientX-drag.current.x)>4)drag.current.moved=true;if(drag.current.moved)setHovered(nearest(e.clientX,e.clientY));};
 const end=(e:PointerEvent<HTMLDivElement>)=>{const d=drag.current;if(!d||d.pointerId!==e.pointerId)return;const rect=root.current?.getBoundingClientRect();const inside=rect&&e.clientY>=rect.top-12&&e.clientY<=rect.bottom+12&&e.clientX>=rect.left-12&&e.clientX<=rect.right+12;const next=inside?(d.moved?nearest(e.clientX,e.clientY):d.started):null;drag.current=null;setHovered(null);if(next&&next!==value)onChange(next);};
 const cancel=()=>{drag.current=null;setHovered(null);};
 const keys=(e:KeyboardEvent<HTMLButtonElement>,id:string)=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const i=items.findIndex(x=>x.id===id);const index=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+items.length)%items.length;const next=items[index];if(next){onChange(next.id);buttons().find(b=>b.dataset.segment===next.id)?.focus();}};
 return <div ref={root} role="group" aria-label={ariaLabel} className={'pa-glass-segments '+className+(hovered?' is-sliding':'')} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}>
  <span className="pa-segment-bubble" aria-hidden="true" style={{width:bubble.w,height:bubble.h,transform:'translate3d('+bubble.x+'px,'+bubble.y+'px,0)',opacity:bubble.w?1:0}}/>
  {items.map(item=><button type="button" key={item.id} data-segment={item.id} className={value===item.id?'is-active':''} aria-label={item.ariaLabel} aria-pressed={value===item.id} tabIndex={value===item.id?0:-1} onKeyDown={e=>keys(e,item.id)} onClick={e=>{if(e.detail===0&&value!==item.id)onChange(item.id);}}>{item.label}</button>)}
 </div>;
}
