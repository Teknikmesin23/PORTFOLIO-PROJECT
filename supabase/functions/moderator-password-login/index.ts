import {createClient} from "npm:@supabase/supabase-js@2.120.0";
// Password-only sign-in for the single active moderator. No email or account
// identifiers are accepted or returned. Auth tokens are returned only after role verification.
const allowedOrigin=(origin:string|null)=>!origin||origin==="https://myzainportfolio.netlify.app"||/^https:\/\/(?:deploy-preview-\d+|[a-f0-9]{24})--myzainportfolio\.netlify\.app$/i.test(origin);
const response=(data:object,status:number,origin:string|null)=>new Response(JSON.stringify(data),{status,headers:{
 "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Pragma":"no-cache",
 "Access-Control-Allow-Origin":origin||"https://myzainportfolio.netlify.app","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"
}});
const envKey=(legacy:string,modern:string):string=>{const old=Deno.env.get(legacy);if(old)return old;try{return JSON.parse(Deno.env.get(modern)||"{}").default||"";}catch{return "";}};
const authOptions={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const encoder=new TextEncoder();
async function fingerprint(req:Request,key:string){
 // Proxy IP is a rate-limiting hint, not authentication. Global limit prevents
 // bypass through changing or spoofing a client-address header.
 const hint=(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,128);
 const hk=await crypto.subtle.importKey("raw",encoder.encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const buffer=await crypto.subtle.sign("HMAC",hk,encoder.encode("moderator-login:"+hint));
 return [...new Uint8Array(buffer)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin"),started=Date.now();
 const failure=async()=>{const delay=Math.max(0,650-(Date.now()-started));if(delay)await new Promise(resolve=>setTimeout(resolve,delay));return response({ok:false,error:"Moderator sign-in unavailable. Check your password or try again later."},401,origin);};
 if(!allowedOrigin(origin))return response({ok:false,error:"Request not permitted."},403,null);
 if(req.method==="OPTIONS")return response({},200,origin);
 if(req.method!=="POST")return response({ok:false,error:"Method not allowed."},405,origin);
 if(Number(req.headers.get("Content-Length")||0)>1024)return response({ok:false,error:"Invalid request."},400,origin);
 const url=Deno.env.get("SUPABASE_URL")||"",anon=envKey("SUPABASE_ANON_KEY","SUPABASE_PUBLISHABLE_KEYS"),service=envKey("SUPABASE_SERVICE_ROLE_KEY","SUPABASE_SECRET_KEYS");
 if(!url||!anon||!service)return await failure();
 let sessionClient:ReturnType<typeof createClient>|null=null,success=false;
 try{
  const reader=req.body?.getReader();if(!reader)return await failure();
  let raw="",size=0,decoder=new TextDecoder();for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return await failure();}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
  let body;try{body=JSON.parse(raw);}catch{return await failure();}
  if(!body||typeof body!=="object"||Array.isArray(body)||typeof body.password!=="string"||!body.password||body.password.length>128)return await failure();
  const server=createClient(url,service,authOptions);
  const fp=await fingerprint(req,service);
  const {data:budget,error:budgetError}=await server.rpc("consume_moderator_login_budget",{p_fingerprint:fp});
  if(budgetError||budget!==true)return await failure();
  const {data:target,error:targetError}=await server.rpc("moderator_login_target");
  if(targetError||typeof target!=="string"||!target)return await failure();
  sessionClient=createClient(url,anon,authOptions);
  const {data:login,error:loginError}=await sessionClient.auth.signInWithPassword({email:target,password:body.password});
  if(loginError||!login.session||!login.user)return await failure();
  const {data:role,error:roleError}=await sessionClient.rpc("verify_moderator_status");
  if(roleError||role?.is_moderator!==true)return await failure();
  success=true;
  return response({ok:true,access_token:login.session.access_token,refresh_token:login.session.refresh_token},200,origin);
 }catch{return await failure();}
 finally{if(sessionClient&&!success)await sessionClient.auth.signOut({scope:"local"}).catch(()=>undefined);}
});
