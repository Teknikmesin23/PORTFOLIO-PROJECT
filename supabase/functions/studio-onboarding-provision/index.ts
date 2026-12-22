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
async function setPin(service:ReturnType<typeof createClient>,secret:string,role:Role,t:Target,pin:string){const salt=randomSalt(),verifier=await digest(secret,role,t,salt,pin);const {data,error}=await service.rpc("studio_pin_set",{p_role:role,p_user_id:t.user_id,p_salt:salt,p_verifier:verifier,p_expected_room_id:t.assignment_room_id});if(error||data!==true)return false;const next=await target(service,role);return Boolean(next?.enabled&&next.user_id===t.user_id&&next.assignment_room_id===t.assignment_room_id&&next.salt===salt&&next.verifier===verifier);}


Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin");
 const fail=(status=403,message="Account verification failed or unavailable. Check your credential or try recovery.")=>json({ok:false,error:message},status,origin);
 if(!isOrigin(origin))return fail();
 if(req.method==="OPTIONS")return json({},200,origin);
 if(req.method!=="POST")return fail(405);
 const token=req.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1],{url,anon,secret}=getConfig();
 if(!token||!url||!anon||!secret)return fail(401);
 const caller=createClient(url,anon,{...authOptions,global:{headers:{Authorization:"Bearer "+token}}});
 const server=createClient(url,secret,authOptions);let reauth:ReturnType<typeof createClient>|null=null;
 try{
  const {data:auth,error}=await caller.auth.getUser(token);
  if(error||!auth.user?.email||!await checkRole(caller,"owner"))return fail();
  const b=await parseBody(req,2048);if(!b||b.confirmed!==true||typeof b.agreement_id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.agreement_id)||!Number.isInteger(b.expected_revision)||Number(b.expected_revision)<1||!strongPin(b.new_pin)||typeof b.owner_password!=="string"||!b.owner_password||b.owner_password.length>256)return fail(400,"Enter a valid six-digit PIN and your recovery password.");
  reauth=createClient(url,anon,authOptions);
  const verified=await reauth.auth.signInWithPassword({email:auth.user.email,password:b.owner_password});
  if(verified.error||verified.data.user?.id!==auth.user.id||!await checkRole(reauth,"owner")||!await checkRole(caller,"owner"))return fail();
  const p={p_owner_id:auth.user.id,p_id:b.agreement_id,p_expected_revision:b.expected_revision};
  const ready=await server.rpc("moderator_onboarding_provision_ready",p);
  if(ready.error||!ready.data||ready.data.id!==b.agreement_id||ready.data.revision!==b.expected_revision)return fail(409,"The exact agreement must be fully signed before activation.");
  const boundActive=async(d:Record<string,unknown>)=>{const current=await target(server,"moderator");return Boolean(current?.enabled&&current.user_id===d.moderator_id&&current.assignment_room_id===d.room_id);};
  if(ready.data.already_bound===true)return await boundActive(ready.data)?json({ok:true,already_bound:true},200,origin):fail(409,"Agreement already used or access revoked; create a new contract.");
  const candidate=ready.data.candidate, room=ready.data.room_id, email=ready.data.technical_email;
  if(typeof candidate?.display_name!=="string"||typeof room!=="string"||email!=="moderator-"+b.agreement_id+"@example.invalid")return fail(503);
  const budget=await caller.rpc("owner_consume_moderator_account_budget");if(budget.error||budget.data!==true)return fail(429,"Too many account requests. Try again later.");
  // Strong technical password is not returned or stored in frontend. The owner only enters the new PIN.
  const technicalPassword="T!"+hex(crypto.getRandomValues(new Uint8Array(24)))+"a9";
  const created=await server.auth.admin.createUser({email,password:technicalPassword,email_confirm:true,app_metadata:{onboarding_agreement_id:b.agreement_id}});
  if(created.error||!created.data.user?.id)return fail(409,"Account could not be created. Check agreement status; existing identities are never overwritten.");
  const uid=created.data.user.id;
  const salt=randomSalt(),verifier=await digest(secret,"moderator",{user_id:uid,email,enabled:true,salt:null,verifier:null,assignment_room_id:room},salt,b.new_pin);
  const result=await server.rpc("moderator_onboarding_provision_bind",{...p,p_moderator_id:uid,p_display_name:candidate.display_name,p_pin_salt:salt,p_pin_verifier:verifier});
  if(result.error){
    // Never delete an identity after an ambiguous commit; re-check assignment first.
    const after=await server.rpc("moderator_onboarding_provision_ready",p);
    if(!after.error&&after.data?.already_bound===true&&after.data.moderator_id===uid&&await boundActive(after.data))return json({ok:true},200,origin);
    if(!after.error&&after.data?.already_bound===false&&["22023","23505","42501","40001"].includes(String(result.error.code))){
      const current=await server.auth.admin.getUserById(uid);
      if(!current.error&&current.data.user?.email===email&&current.data.user.app_metadata?.onboarding_agreement_id===b.agreement_id)await server.auth.admin.deleteUser(uid);
    }
    return fail(503,"Activation was not confirmed. Review the agreement before retrying.");
  }
  const confirmed=await server.rpc("moderator_onboarding_provision_ready",p);
  if(confirmed.error||confirmed.data?.already_bound!==true||confirmed.data?.moderator_id!==uid||!await boundActive(confirmed.data))return fail(503,"Activation was not confirmed. Review agreement status before retrying.");
  return json({ok:true},200,origin);
 }catch{return fail(503);}
 finally{if(reauth)await reauth.auth.signOut({scope:"local"}).catch(()=>undefined);}
});
