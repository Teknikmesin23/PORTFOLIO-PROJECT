import { createClient } from "npm:@supabase/supabase-js@2.120.0";

// This function is server-only. Never return or log request bodies, tokens, or passwords.
const allowedOrigin = (origin: string | null) => !origin ||
  origin === "https://myzainportfolio.netlify.app" ||
  /^https:\/\/(?:deploy-preview-\d+|[a-f0-9]{24})--myzainportfolio\.netlify\.app$/i.test(origin);
const json = (data: object, status: number, origin: string | null) => new Response(JSON.stringify(data), {
  status, headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin || "https://myzainportfolio.netlify.app",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
  },
});
const envKey = (legacy: string, modern: string): string => {
  const raw = Deno.env.get(legacy);
  if(raw)return raw;
  try{return JSON.parse(Deno.env.get(modern) || "{}").default || "";}catch{return "";}
};
const passwordOK = (value: unknown): value is string => typeof value === "string" && value.length >= 12 &&
 value.length <= 128 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9\s]/.test(value);
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req: Request) => {
  const origin=req.headers.get("Origin");
  if(!allowedOrigin(origin))return json({ok:false,error:"Origin not permitted."},403,null);
  if(req.method==="OPTIONS")return json({},200,origin);
  if(req.method!=="POST")return json({ok:false,error:"Method not allowed."},405,origin);
  const token=req.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1];
  if(!token)return json({ok:false,error:"Authentication required."},401,origin);
  if(Number(req.headers.get("Content-Length")||0)>4096)return json({ok:false,error:"Request too large."},413,origin);
  const url=Deno.env.get("SUPABASE_URL")||"";
  const anon=envKey("SUPABASE_ANON_KEY","SUPABASE_PUBLISHABLE_KEYS");
  const service=envKey("SUPABASE_SERVICE_ROLE_KEY","SUPABASE_SECRET_KEYS");
  if(!url||!anon||!service)return json({ok:false,error:"Account service unavailable."},503,origin);
  const caller=createClient(url,anon,{...options,global:{headers:{Authorization:"Bearer "+token}}});
  const reauth=createClient(url,anon,options);
  let freshSession=false;
  try{
    const {data:authData,error:authError}=await caller.auth.getUser(token);
    if(authError||!authData.user?.email)return json({ok:false,error:"Authentication required."},401,origin);
    const {data:verified,error:verifyError}=await caller.rpc("is_verified_admin");
    if(verifyError||verified!==true)return json({ok:false,error:"Owner access required."},403,origin);
    const reader=req.body?.getReader();
    if(!reader)return json({ok:false,error:"Invalid request."},400,origin);
    let length=0,raw="",decoder=new TextDecoder();
    for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>4096){await reader.cancel();return json({ok:false,error:"Request too large."},413,origin);}raw+=decoder.decode(value,{stream:true});}
    raw+=decoder.decode();
    let body:Record<string,unknown>;
    try{const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw Error();body=parsed;}catch{return json({ok:false,error:"Invalid request."},400,origin);}
    const {action,password,owner_password,email,display_name,user_id}=body;
    if((action!=="create"&&action!=="reset")||!passwordOK(password)||typeof owner_password!=="string"||!owner_password||owner_password.length>256)
      return json({ok:false,error:"Invalid account request. Use a strong new password."},400,origin);
    const suppliedEmail=typeof email==="string"?email.trim().toLowerCase():"";
    if(action==="create"&&email!==undefined&&typeof email!=="string")return json({ok:false,error:"Invalid account request."},400,origin);
    const cleanEmail=action==="create"&&!suppliedEmail?"moderator-"+crypto.randomUUID()+"@example.invalid":suppliedEmail;
    const cleanName=typeof display_name==="string"?display_name.trim():"";
    if(action==="create"&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)||cleanEmail.length>254||cleanName.length<2||cleanName.length>80||["developer project","admin","owner","moderator"].includes(cleanName.toLowerCase())))
      return json({ok:false,error:"A valid moderator email and display name are required."},400,origin);
    if(action==="reset"&&(typeof user_id!=="string"||!uuid.test(user_id)))return json({ok:false,error:"Invalid moderator account."},400,origin);
    const {data:budget,error:budgetError}=await caller.rpc("owner_consume_moderator_account_budget");
    if(budgetError||budget!==true)return json({ok:false,error:"Account changes temporarily limited. Try again later."},429,origin);
    const {data:login,error:loginError}=await reauth.auth.signInWithPassword({email:authData.user.email,password:owner_password});
    freshSession=Boolean(login.session);
    if(loginError||login.user?.id!==authData.user.id||!login.session)return json({ok:false,error:"Owner password verification failed."},403,origin);
    const {data:ownerAgain,error:ownerAgainError}=await reauth.rpc("is_verified_admin");
    if(ownerAgainError||ownerAgain!==true)return json({ok:false,error:"Owner access required."},403,origin);
    const {data:roster,error:rosterError}=await reauth.rpc("owner_list_comment_moderators");
    if(rosterError||!Array.isArray(roster))return json({ok:false,error:"Moderator roster unavailable."},503,origin);
    const admin=createClient(url,service,options);
    if(action==="reset"){
      const match=roster.find((item:{user_id?:string})=>item.user_id===user_id);
      if(!match||user_id===authData.user.id)return json({ok:false,error:"Only the active moderator account can be reset."},403,origin);
      const {error}=await admin.auth.admin.updateUserById(user_id as string,{password});
      if(error)return json({ok:false,error:"Password could not be reset."},400,origin);
      return json({ok:true},200,origin);
    }
    if(roster.length!==0)return json({ok:false,error:"Only one active moderator is permitted. Revoke the existing role first."},409,origin);
    // Owner provisions a new credentialed identity; this does not send an email or prove mailbox ownership.
    // Existing emails are rejected by Auth; never update or grant an existing account automatically.
    const {data:created,error:createError}=await admin.auth.admin.createUser({email:cleanEmail,password,email_confirm:true});
    if(createError||!created.user?.id)return json({ok:false,error:"Unable to create a new account. Existing email addresses are not overwritten; try a valid email if the generated technical identifier is not accepted."},409,origin);
    const createdId=created.user.id;
    const {data:granted,error:grantError}=await reauth.rpc("owner_set_comment_moderator",{p_email:cleanEmail,p_display_name:cleanName});
    if(!grantError&&granted?.user_id===createdId)return json({ok:true},200,origin);
    // Confirm the actual roster before compensation. Delete ONLY an Auth identity made by this request,
    // never an existing account, and never delete a role that may actually have been granted.
    const {data:after,error:afterError}=await reauth.rpc("owner_list_comment_moderators");
    if(!afterError&&Array.isArray(after)){
      if(after.some((item:{user_id?:string})=>item.user_id===createdId))return json({ok:true},200,origin);
      const definitiveFailure=Boolean(grantError&&["23505","22023","42501"].includes(String(grantError.code)));
      if(!definitiveFailure)return json({ok:false,error:"Account assignment could not be confirmed. Contact the owner support before retrying."},503,origin);
      const {error:cleanupError}=await admin.auth.admin.deleteUser(createdId);
      if(!cleanupError)return json({ok:false,error:"Account could not be assigned; the new unused identity was removed."},409,origin);
    }
    return json({ok:false,error:"Account assignment could not be confirmed. Contact the owner support before retrying."},503,origin);
  }catch{return json({ok:false,error:"Account service unavailable."},503,origin);}
  finally{if(freshSession)await reauth.auth.signOut({scope:"local"}).catch(()=>undefined);}
});
