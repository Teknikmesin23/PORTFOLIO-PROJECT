/** Layout policy, not authorization: deny narrow/coarse phone-sized screens, including landscape. */
export function isModeratorScreenEligible():boolean{
 if(typeof window==='undefined'||!window.matchMedia('(min-width: 768px)').matches)return false;
 const coarse=window.matchMedia('(pointer: coarse)').matches;
 if(!coarse)return true;
 return Math.min(window.screen.width,window.screen.height)>=600;
}
