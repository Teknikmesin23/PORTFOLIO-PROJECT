import {useEffect} from 'react';

/**
 * Animates only the native hint. The actual input value, accessible label,
 * keyboard selection and draft are never modified. No React rerenders per character.
 */
export function useTypewriterPlaceholder(ref:{readonly current:HTMLTextAreaElement|null},text:string,enabled:boolean) {
 useEffect(()=>{
  const input=ref.current;
  if(!input)return;
  let timer:number|undefined,visible=false,disposed=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const glyphs=Array.from(text);
  const reset=()=>{if(timer!==undefined)window.clearTimeout(timer);timer=undefined;input.placeholder=text;delete input.dataset.eaChatPlaceholder;};
  const canAnimate=()=>enabled&&visible&&!disposed&&!reduced.matches&&!document.hidden&&!input.value&&!input.disabled;
  const later=(fn:()=>void,delay:number)=>{timer=window.setTimeout(()=>{timer=undefined;if(canAnimate())fn();else reset();},delay);};
  const cycle=()=>{
   if(!canAnimate()){reset();return;}
   input.placeholder='';
   input.dataset.eaChatPlaceholder='typing';
   let count=0;
   const tick=()=>{
    input.placeholder=glyphs.slice(0,++count).join('');
    if(count<glyphs.length)later(tick,55);
    else later(()=>{input.dataset.eaChatPlaceholder='fade';later(cycle,750);},1800);
   };
   later(tick,65);
  };
  const refresh=()=>{reset();if(canAnimate())later(cycle,180);};
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
   const next=entries.some(entry=>entry.isIntersecting);
   if(next!==visible){visible=next;refresh();}
  },{threshold:0.05});
  if(observer)observer.observe(input);else{visible=true;refresh();}
  const onInput=()=>{if(input.value)reset();else if(timer===undefined)refresh();};
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  input.addEventListener('input',onInput);
  return()=>{disposed=true;observer?.disconnect();document.removeEventListener('visibilitychange',refresh);reduced.removeEventListener('change',refresh);input.removeEventListener('input',onInput);reset();};
 },[ref,text,enabled]);
}
