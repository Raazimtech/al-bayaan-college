import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,"Content-Type":"application/json"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return json({error:"Method not allowed."},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return json({error:"Server configuration is incomplete."},500);
 const authorization=req.headers.get("Authorization")??"";
 if(!authorization.startsWith("Bearer "))return json({error:"Authentication required."},401);
 const userClient=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:authData,error:authError}=await userClient.auth.getUser(authorization.slice(7));
 if(authError||!authData.user)return json({error:"Your session is invalid or expired."},401);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:actor,error:actorError}=await admin.from("profiles").select("role").eq("id",authData.user.id).maybeSingle();
 if(actorError||actor?.role!=="admin")return json({error:"Administrator access required."},403);
 let body:Record<string,unknown>;try{body=await req.json()}catch{return json({error:"Invalid JSON body."},400)}
 const action=String(body.action??"");
 try{
  if(action==="delete_payment_proof"){
   const requestId=String(body.payment_request_id??"");
   if(!/^[0-9a-f-]{36}$/i.test(requestId))return json({error:"Invalid payment request."},400);
   const {data:payment,error:paymentError}=await admin.from("payment_requests").select("id,status,proof_file_path").eq("id",requestId).maybeSingle();
   if(paymentError)throw paymentError;
   if(!payment)return json({error:"Payment request not found."},404);
   if(payment.status!=="approved"&&payment.status!=="rejected")return json({error:"Only approved or rejected payment screenshots can be deleted."},409);
   if(!payment.proof_file_path)return json({success:true,already_deleted:true});
   const {error:storageError}=await admin.storage.from("payment-proofs").remove([payment.proof_file_path]);
   if(storageError)throw storageError;
   const {data:updated,error:updateError}=await admin.from("payment_requests")
    .update({proof_file_path:null,proof_deleted_at:new Date().toISOString(),proof_deleted_by:authData.user.id})
    .eq("id",requestId).eq("status",payment.status).eq("proof_file_path",payment.proof_file_path)
    .select("id").maybeSingle();
   if(updateError)throw updateError;
   if(!updated)throw new Error("The screenshot was removed, but the payment record changed before cleanup completed. Contact support to reconcile the record.");
   await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"payment_proof_deleted",entity_type:"payment_request",entity_id:requestId,details:{proof_deleted:true}});
   return json({success:true});
  }
  if(action==="list_users"){
   const page=Math.max(1,Math.floor(Number(body.page)||1));
   const perPage=Math.max(1,Math.min(100,Math.floor(Number(body.per_page)||50)));
   const {data:listed,error}=await admin.auth.admin.listUsers({page,perPage});if(error)throw error;
   const users=listed.users??[],ids=users.map(u=>u.id);
   const {data:profiles,error:pe}=ids.length?await admin.from("profiles").select("id,full_name,username,account_status,role,preferred_language,created_at").in("id",ids):{data:[],error:null};
   if(pe)throw pe;const map=new Map((profiles??[]).map(p=>[p.id,p]));
   return json({users:users.map(u=>{const p=map.get(u.id);return{id:u.id,username:p?.username??"",full_name:p?.full_name??"",role:p?.role??"student",account_status:p?.account_status??"pending",preferred_language:p?.preferred_language??"en",created_at:u.created_at,banned:Boolean(u.banned_until&&new Date(u.banned_until).getTime()>Date.now())}}),page,per_page:perPage,has_more:users.length===perPage});
  }
  const userId=String(body.user_id??"");
  if(["approve_student","reject_student","reset_student_password","delete_student","update_student","suspend_user","restore_user"].includes(action)){
   if(!userId||userId===authData.user.id)return json({error:"Invalid student account."},400);
   const {data:target,error:te}=await admin.from("profiles").select("id,role,username,account_status").eq("id",userId).maybeSingle();
   if(te)throw te;if(!target||target.role!=="student")return json({error:"Only student accounts can be managed here."},404);
   if(action==="approve_student"||action==="reject_student"){
    const status=action==="approve_student"?"approved":"rejected";
    const {error}=await admin.from("profiles").update({account_status:status}).eq("id",userId);if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:status==="approved"?"student_approved":"student_rejected",entity_type:"profile",entity_id:userId,details:{username:target.username}});
    return json({success:true,account_status:status});
   }
   if(action==="reset_student_password"){
    const password=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>"ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*"[b%63]).join("");
    const {error}=await admin.auth.admin.updateUserById(userId,{password});if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_password_reset",entity_type:"profile",entity_id:userId,details:{username:target.username}});
    return json({success:true,temporary_password:password});
   }
   if(action==="delete_student"){
    const [payments,subs,entitlements]=await Promise.all([
     admin.from("payment_requests").select("id",{count:"exact",head:true}).eq("student_id",userId),
     admin.from("subscriptions").select("id",{count:"exact",head:true}).eq("student_id",userId),
     admin.from("course_entitlements").select("id",{count:"exact",head:true}).eq("student_id",userId)
    ]);
    if(payments.error)throw payments.error;if(subs.error)throw subs.error;if(entitlements.error)throw entitlements.error;
    if((payments.count??0)+(subs.count??0)+(entitlements.count??0)>0)return json({error:"This student has payment or course records. Suspend the account instead so financial and learning records remain intact."},409);
    const {error}=await admin.auth.admin.deleteUser(userId);if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_deleted",entity_type:"profile",entity_id:userId,details:{username:target.username}});
    return json({success:true});
   }
   if(action==="update_student"){
    const fullName=String(body.full_name??"").trim(),username=String(body.username??"").trim().toLowerCase();
    if(fullName.length<2||fullName.length>100)return json({error:"Enter a valid student name."},400);
    if(!/^[a-z0-9_]{3,24}$/.test(username))return json({error:"Enter a valid username (3–24 letters, numbers or underscores)."},400);
    const {data:conflict,error:ce}=await admin.from("profiles").select("id").eq("username",username).neq("id",userId).maybeSingle();if(ce)throw ce;if(conflict)return json({error:"That username is already in use."},409);
    const {error}=await admin.from("profiles").update({full_name:fullName,username}).eq("id",userId);if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_profile_updated",entity_type:"profile",entity_id:userId,details:{full_name:fullName,username}});
    return json({success:true});
   }
   if(action==="suspend_user"||action==="restore_user"){
    const {error}=await admin.auth.admin.updateUserById(userId,{ban_duration:action==="suspend_user"?"876000h":"none"});if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:action==="suspend_user"?"student_suspended":"student_restored",entity_type:"profile",entity_id:userId,details:{}});
    return json({success:true});
   }
  }
  return json({error:"Unsupported administrator action."},400);
 }catch(error){console.error("admin-users error",error);return json({error:error instanceof Error?error.message:"Administrator operation failed."},500)}
});