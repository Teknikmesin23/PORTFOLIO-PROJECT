import {createClient} from "npm:@supabase/supabase-js@2.120.0";
type Role="owner"|"moderator";
type Target={user_id:string;email:string;salt:string|null;verifier:string|null;enabled:boolean;assignment_room_id:string|null};
const validRole=(r:unknown):r is Role=>r==="owner"||r==="moderator";
const validPin=(p:unknown):p is string=>typeof p==="string"&&/^\d{6}$/.test(p);
const strongPin=(p:unknown):p is string=>validPin(p)&&!/^([0-9])\1{5}$/.test(p)&&!["123456","654321","012345","543210","123123","112233","121212"].includes(p);
const isOrigin=(o:string|null)=>!o||o==="https://myzainportfolio.netlify.app"||/^https:\/\/(?:deploy-preview-\d+|[a-f0-9]{24})--myzainportfolio\.netlify\.app$/i.test(o);
const json=(data:object,status:number,origin:string|null)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Pragma":"no-cache","Access-Control-Allow-Origin":origin||"https://myzainportfolio.netlify.app","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}});
const envKey=(legacy:string,modern:string)=>{const old=Deno.env.get(legacy);if(old)return old;try{return JSON.parse(Deno.env.get(modern)||"{}").default||"";}catch{return "";}};
const authOptions={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const enc=new TextEncoder();
const hex=(bytes:Uint8Array)=>[...bytes].map(x=>x.toString(16).padStart(2,"0")).join("");
const randomSalt=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function hmac(key:string,value:string){const k=await crypto.subtle.importKey("raw",enc.encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return hex(new Uint8Array(await crypto.subtle.sign("HMAC",k,enc.encode(value))));}
const constantEq=(a:string,b:string)=>{let diff=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return diff===0;};
const digest=(key:string,role:Role,t:Target,salt:string,pin:string)=>hmac(key,["studio-pin-v1",role,t.user_id,t.assignment_room_id||"",salt,pin].join("|"));
const sameTarget=(a:Target|null,b:Target|null)=>Boolean(a&&b&&a.user_id===b.user_id&&a.assignment_room_id===b.assignment_room_id&&a.salt===b.salt&&a.verifier===b.verifier&&a.enabled===b.enabled);
const getConfig=()=>({url:Deno.env.get("SUPABASE_URL")||"",anon:envKey("SUPABASE_ANON_KEY","SUPABASE_PUBLISHABLE_KEYS"),secret:envKey("SUPABASE_SERVICE_ROLE_KEY","SUPABASE_SECRET_KEYS")});
async function parseBody(req:Request,limit:number):Promise<Record<string,unknown>|null>{if(Number(req.headers.get("Content-Length")||0)>limit)return null;const reader=req.body?.getReader();if(!reader)return null;let bytes=0,text="",decoder=new TextDecoder();for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit){await reader.cancel();return null;}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();try{const b=JSON.parse(text);return b&&typeof b==="object"&&!Array.isArray(b)?b:null;}catch{return null;}}
const remoteHint=(req:Request)=>(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,128);
async function target(service:ReturnType<typeof createClient>,role:Role):Promise<Target|null>{const {data,error}=await service.rpc("studio_pin_target",{p_role:role});if(error||!data||typeof data.user_id!=="string"||typeof data.email!=="string")return null;return data as Target;}
async function consume(service:ReturnType<typeof createClient>,secret:string,role:Role,req:Request){const fp=await hmac(secret,"studio-pin-rate|"+role+"|"+remoteHint(req));const {data,error}=await service.rpc("studio_pin_consume",{p_role:role,p_fingerprint:fp});return !error&&data===true;}
async function resetBudget(service:ReturnType<typeof createClient>,role:Role){const {error}=await service.rpc("studio_pin_success",{p_role:role});return !error;}
async function checkRole(c:ReturnType<typeof createClient>,role:Role){if(role==="owner"){const r=await c.rpc("is_verified_admin");return !r.error&&r.data===true;}const r=await c.rpc("verify_moderator_status");return !r.error&&r.data?.is_moderator===true;}
async function checkPin(service:ReturnType<typeof createClient>,secret:string,role:Role,t:Target,pin:string,req:Request){if(!await consume(service,secret,role,req))return false;const computed=await digest(secret,role,t,t.salt||"00000000000000000000000000000000",pin);return t.enabled===true&&typeof t.verifier==="string"&&constantEq(computed,t.verifier);}
async function setPin(service:ReturnType<typeof createClient>,secret:string,role:Role,t:Target,pin:string){const salt=randomSalt(),verifier=await digest(secret,role,t,salt,pin);const {data,error}=await service.rpc("studio_pin_set",{p_role:role,p_user_id:t.user_id,p_salt:salt,p_verifier:verifier,p_expected_room_id:t.assignment_room_id});return !error&&data===true;}

Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin"),start=Date.now();
 const fail=async()=>{const delay=Math.max(0,700-(Date.now()-start));if(delay)await new Promise(r=>setTimeout(r,delay));return json({ok:false,error:"PIN sign-in failed or temporarily locked. Use recovery if needed."},401,origin);};
 if(!isOrigin(origin))return json({ok:false,error:"Request not permitted."},403,null);
 if(req.method==="OPTIONS")return json({},200,origin);
 if(req.method!=="POST")return json({ok:false,error:"Method not allowed."},405,origin);
 const {url,anon,secret}=getConfig();if(!url||!anon||!secret)return await fail();
 let sessionClient:ReturnType<typeof createClient>|null=null,success=false;
 try{
  const body=await parseBody(req,512);
  if(!body||!validRole(body.role)||!validPin(body.pin))return await fail();
  const role=body.role,pin=body.pin,server=createClient(url,secret,authOptions);
  if(!await consume(server,secret,role,req))return await fail();
  const t=await target(server,role);
  // Compute even if no configured PIN, so failures do not reveal enrollment.
  const dummy:Target={user_id:"00000000-0000-0000-0000-000000000000",email:"",salt:null,verifier:null,enabled:false,assignment_room_id:null};
  const actual=t||dummy,computed=await digest(secret,role,actual,actual.salt||"00000000000000000000000000000000",pin);
  if(!t?.enabled||typeof t.verifier!=="string"||!constantEq(computed,t.verifier))return await fail();
  if(!sameTarget(t,await target(server,role)))return await fail();
  // Generate an action token for the exact existing account on the server only.
  // No mail is sent; no link/token hash/account email is returned or logged.
  const result=await server.auth.admin.generateLink({type:"magiclink",email:t.email});
  if(result.error||result.data.user?.id!==t.user_id||!result.data.properties?.hashed_token)return await fail();
  if(!sameTarget(t,await target(server,role)))return await fail();
  sessionClient=createClient(url,anon,authOptions);
  const verified=await sessionClient.auth.verifyOtp({token_hash:result.data.properties.hashed_token,type:"email"});
  if(verified.error||verified.data.user?.id!==t.user_id||!verified.data.session||!await checkRole(sessionClient,role)||!sameTarget(t,await target(server,role)))return await fail();
  if(!await resetBudget(server,role))return await fail();
  success=true;
  return json({ok:true,access_token:verified.data.session.access_token,refresh_token:verified.data.session.refresh_token},200,origin);
 }catch{return await fail();}
 finally{if(sessionClient&&!success)await sessionClient.auth.signOut({scope:"local"}).catch(()=>undefined);}
});
