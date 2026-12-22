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
 const fail=(status=403)=>json({ok:false,error:"Account verification failed or unavailable. Check your credential or try recovery."},status,origin);
 if(!isOrigin(origin))return json({ok:false,error:"Request not permitted."},403,null);
 if(req.method==="OPTIONS")return json({},200,origin);
 if(req.method!=="POST")return json({ok:false,error:"Method not allowed."},405,origin);
 const token=req.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1];
 if(!token)return fail(401);
 const {url,anon,secret}=getConfig();if(!url||!anon||!secret)return fail(503);
 const caller=createClient(url,anon,{...authOptions,global:{headers:{Authorization:"Bearer "+token}}});
 const server=createClient(url,secret,authOptions);
 let reauth:ReturnType<typeof createClient>|null=null;
 try{
  const {data:auth,error:authError}=await caller.auth.getUser(token);
  if(authError||!auth.user?.email)return fail(401);
  const role:Role|null=await checkRole(caller,"owner")?"owner":await checkRole(caller,"moderator")?"moderator":null;
  if(!role)return fail();
  const active=await target(server,role);
  if(!active||active.user_id!==auth.user.id)return fail();
  const body=await parseBody(req,4096);
  if(!body)return fail(400);
  const {action,credential_type,credential,new_pin,target_user_id,email,display_name}=body;
  if(action==="status"){
    const mod=role==="owner"?await target(server,"moderator"):null;
    return json({ok:true,role,pin_enabled:active.enabled,moderator:mod?{user_id:mod.user_id,pin_enabled:mod.enabled}:null},200,origin);
  }
  if(!["set-own","disable-own","set-moderator","provision"].includes(String(action)))return fail(400);
  if(action!=="set-own"&&credential_type!=="password")return json({ok:false,error:"Use your stronger recovery password for account management."},400,origin);
  if((action==="set-moderator"||action==="provision"||action==="disable-own")&&role!=="owner")return fail();
  if(action!=="disable-own"&&!strongPin(new_pin))return json({ok:false,error:"Choose exactly six digits; avoid repeated or obvious sequential codes."},400,origin);
  if(credential_type==="pin"){
   if(!validPin(credential)||!await checkPin(server,secret,role,active,credential,req)||!sameTarget(active,await target(server,role)))return fail();
   if(!await resetBudget(server,role))return fail(503);
  }else if(credential_type==="password"){
   if(typeof credential!=="string"||!credential||credential.length>256)return fail();
   reauth=createClient(url,anon,authOptions);
   const verified=await reauth.auth.signInWithPassword({email:auth.user.email,password:credential});
   if(verified.error||verified.data.user?.id!==auth.user.id||!verified.data.session||!await checkRole(reauth,role))return fail();
  }else return fail(400);
  if(!await checkRole(caller,role))return fail();
  const current=await target(server,role);
  if(!current||current.user_id!==active.user_id||current.assignment_room_id!==active.assignment_room_id)return fail();
  if(action==="set-own"){
   if(!await setPin(server,secret,role,current,new_pin as string))return fail(503);
   await resetBudget(server,role);
   return json({ok:true},200,origin);
  }
  if(action==="disable-own"){
   const r=await server.rpc("studio_pin_delete",{p_role:role,p_user_id:current.user_id,p_expected_room_id:current.assignment_room_id});
   if(r.error||r.data!==true)return fail(503);
   return json({ok:true},200,origin);
  }
  if(action==="set-moderator"){
   const moderator=await target(server,"moderator");
   if(!moderator||typeof target_user_id!=="string"||target_user_id!==moderator.user_id)return fail();
   if(!await setPin(server,secret,"moderator",moderator,new_pin as string))return fail(503);
   await resetBudget(server,"moderator");
   return json({ok:true},200,origin);
  }
  // Explicit owner provisioning of a new PIN account only; never overwrite an existing identity.
  const suppliedEmail=typeof email==="string"?email.trim().toLowerCase():"";
  if(email!==undefined&&typeof email!=="string")return fail(400);
  const cleanEmail=suppliedEmail||"moderator-"+crypto.randomUUID()+"@example.invalid";
  const cleanName=typeof display_name==="string"?display_name.trim():"";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)||cleanEmail.length>254||cleanName.length<2||cleanName.length>80||["developer project","admin","owner","moderator"].includes(cleanName.toLowerCase()))return fail(400);
  const roster=await caller.rpc("owner_list_comment_moderators");
  if(roster.error||!Array.isArray(roster.data))return fail(503);
  if(roster.data.length!==0)return json({ok:false,error:"Remove existing moderator access before creating another."},409,origin);
  const budget=await caller.rpc("owner_consume_moderator_account_budget");
  if(budget.error||budget.data!==true)return fail(429);
  // High-entropy technical password is never displayed, stored by this function, or logged.
  const technicalPassword="T!"+hex(crypto.getRandomValues(new Uint8Array(24)))+"a9";
  const created=await server.auth.admin.createUser({email:cleanEmail,password:technicalPassword,email_confirm:true});
  if(created.error||!created.data.user?.id)return json({ok:false,error:"Could not create a new account. Existing emails are never overwritten; try a valid email if the generated technical address is rejected."},409,origin);
  const id=created.data.user.id;
  const grant=await caller.rpc("owner_set_comment_moderator",{p_email:cleanEmail,p_display_name:cleanName});
  if(grant.error||grant.data?.user_id!==id){
   const check=await caller.rpc("owner_list_comment_moderators");
   if(check.error||!Array.isArray(check.data))return json({ok:false,error:"Assignment could not be confirmed. Review moderator settings before retrying."},503,origin);
   if(!check.data.some((x:{user_id?:string})=>x.user_id===id)){
    const definitive=Boolean(grant.error&&["23505","22023","42501"].includes(String(grant.error.code)));
    if(definitive){const removed=await server.auth.admin.deleteUser(id);if(!removed.error)return json({ok:false,error:"Account could not be assigned; unused new identity removed."},409,origin);}
    return json({ok:false,error:"Assignment could not be confirmed. Review moderator settings before retrying."},503,origin);
   }
  }
  const moderator=await target(server,"moderator");
  if(!moderator||moderator.user_id!==id||!await setPin(server,secret,"moderator",moderator,new_pin as string))
   return json({ok:false,error:"Account assignment may exist, but PIN enrollment could not be confirmed. Review the active moderator and reset PIN before retrying."},503,origin);
  await resetBudget(server,"moderator");
  return json({ok:true},200,origin);
 }catch{return fail(503);}
 finally{if(reauth)await reauth.auth.signOut({scope:"local"}).catch(()=>undefined);}
});
