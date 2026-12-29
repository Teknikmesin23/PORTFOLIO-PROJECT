import {useEffect,useState,type RefObject} from 'react'
export type AxonDetail = {id:string;title?:string;text?:string;modal?:boolean;host?:HTMLElement|null}
export const AXON_DETAIL_EVENT='axon-detail-v2'
export function announceAxonDetail(detail:AxonDetail){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent(AXON_DETAIL_EVENT,{detail}))}
export function clearAxonDetail(id:string){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent(AXON_DETAIL_EVENT,{detail:{id,close:true}}))}
export function useAxonDetail(id:string|null,modal=false,host?:RefObject<HTMLElement|null>,title?:string,text?:string){
 useEffect(()=>{if(!id)return;announceAxonDetail({id,modal,host:host?.current,title,text});return()=>clearAxonDetail(id)},[id,modal,host,title,text])
}
export function axonDeviceAllowed(width:number,height:number,userAgent:string){
 const phone=/iPhone|iPod|Windows Phone|Android.*Mobile|Mobile.*Android/i.test(userAgent)
 return !phone && width>=600 && height>=420
}

export function useAxonDevice(){
 const read=()=>typeof window!=='undefined'&&axonDeviceAllowed(window.innerWidth,window.innerHeight,navigator.userAgent)
 const [allowed,setAllowed]=useState(read)
 useEffect(()=>{const update=()=>setAllowed(read());window.addEventListener('resize',update);update();return()=>window.removeEventListener('resize',update)},[])
 return allowed
}
