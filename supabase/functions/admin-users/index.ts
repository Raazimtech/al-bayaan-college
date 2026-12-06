import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const allowedOrigins = new Set([
  "https://raazimtech.github.io",
  "https://al-bayaan-college.vercel.app",
]);
const corsHeadersFor = (req: Request): Record<string, string> => {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};
const json=(body:unknown,status=200,headers:Record<string,string>={})=>new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json"}});
Deno.serve(async(req:Request)=>{
 const corsHeaders=corsHeadersFor(req);
 const respond=(body:unknown,status=200)=>json(body,status,corsHeaders);
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return respond({error:"Method not allowed."},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return respond({error:"Server configuration is incomplete."},500);
 const authorization=req.headers.get("Authorization")??"";
 if(!authorization.startsWith("Bearer "))return respond({error:"Authentication required."},401);
 const userClient=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:authData,error:authError}=await userClient.auth.getUser(authorization.slice(7));
 if(authError||!authData.user)return respond({error:"Your session is invalid or expired."},401);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:actor,error:actorError}=await admin.from("profiles").select("role,account_status").eq("id",authData.user.id).maybeSingle();
 if(actorError||actor?.role!=="admin"||actor?.account_status!=="approved")return respond({error:"Administrator access required."},403);
 let body:Record<string,unknown>;try{body=await req.json()}catch{return respond({error:"Invalid JSON body."},400)}
 const action=String(body.action??"");
 try{
  if(action==="delete_payment_proof"){
   const requestId=String(body.payment_request_id??"");
   if(!/^[0-9a-f-]{36}$/i.test(requestId))return respond({error:"Invalid payment request."},400);
   const {data:payment,error:paymentError}=await admin.from("payment_requests").select("id,status,proof_file_path").eq("id",requestId).maybeSingle();
   if(paymentError)throw paymentError;
   if(!payment)return respond({error:"Payment request not found."},404);
   if(payment.status!=="approved"&&payment.status!=="rejected")return respond({error:"Only approved or rejected payment screenshots can be deleted."},409);
   if(!payment.proof_file_path)return respond({success:true,already_deleted:true});
   const {error:storageError}=await admin.storage.from("payment-proofs").remove([payment.proof_file_path]);
   if(storageError)throw storageError;
   const {data:updated,error:updateError}=await admin.from("payment_requests")
    .update({proof_file_path:null,proof_deleted_at:new Date().toISOString(),proof_deleted_by:authData.user.id})
    .eq("id",requestId).eq("status",payment.status).eq("proof_file_path",payment.proof_file_path)
    .select("id").maybeSingle();
   if(updateError)throw updateError;
   if(!updated)throw new Error("The screenshot was removed, but the payment record changed before cleanup completed. Contact support to reconcile the record.");
   await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"payment_proof_deleted",entity_type:"payment_request",entity_id:requestId,details:{proof_deleted:true}});
   return respond({success:true});
  }
  if(action==="list_users"){
   const page=Math.max(1,Math.floor(Number(body.page)||1));
   const perPage=Math.max(1,Math.min(100,Math.floor(Number(body.per_page)||50)));
   const status=body.status==="pending"?"pending":"approved";
   const from=(page-1)*perPage;
   let query=admin.from("profiles")
    .select("id,full_name,username,account_status,role,preferred_language,created_at",{count:"exact"})
    .eq("role","student").eq("account_status",status)
    .order("created_at",{ascending:false});
   const search=String(body.search??"").trim().slice(0,80).replace(/[,%_().\\"]/g," ").replace(/\s+/g," ").trim();
   if(search)query=query.or("full_name.ilike.%"+search+"%,username.ilike.%"+search+"%");
   const {data:profiles,count,error}=await query.range(from,from+perPage-1);
   if(error)throw error;
   const users=await Promise.all((profiles??[]).map(async p=>{
    const {data:userData,error:userError}=await admin.auth.admin.getUserById(p.id);
    if(userError)console.error("Could not read auth status for student",p.id,userError);
    const authUser=userData?.user??null;
    return {
     id:p.id,username:p.username??"",full_name:p.full_name??"",role:p.role,
     account_status:p.account_status,preferred_language:p.preferred_language??"en",
     created_at:p.created_at,
     banned:Boolean(authUser?.banned_until&&new Date(authUser.banned_until).getTime()>Date.now())
    };
   }));
   const total=count??0;
   return respond({users,page,per_page:perPage,total,has_more:from+users.length<total});
  }
  if(action==="log_activity"){
   const allowedActions=new Set([
    "course_created","course_updated","course_published","course_unpublished",
    "level_created","level_updated","level_deleted","level_published","level_unpublished","level_reordered",
    "lesson_created","lesson_updated","lesson_deleted","lesson_published","lesson_unpublished","lesson_reordered",
    "announcement_created","announcement_updated","announcement_published","announcement_unpublished","announcement_deleted",
    "package_updated","homepage_content_updated","payment_methods_updated"
   ]);
   const logAction=String(body.log_action??"").trim();
   const entityType=String(body.entity_type??"").trim();
   const entityId=body.entity_id==null||body.entity_id===""?null:String(body.entity_id);
   const allowedEntities=new Set(["course","level","lesson","announcement","package","site_content","payment_method"]);
   if(!allowedActions.has(logAction)||!allowedEntities.has(entityType))return respond({error:"Invalid activity record."},400);
   if(entityId&&!/^[0-9a-f-]{36}$/i.test(entityId))return respond({error:"Invalid activity target."},400);
   const details=body.details&&typeof body.details==="object"&&!Array.isArray(body.details)?body.details:{};
   if(JSON.stringify(details).length>4000)return respond({error:"Activity details are too large."},400);
   const {error}=await admin.from("audit_logs").insert({
    actor_id:authData.user.id,action:logAction,entity_type:entityType,entity_id:entityId,details
   });
   if(error)throw error;
   return respond({success:true});
  }
  const userId=String(body.user_id??"");
  if(["approve_student","reject_student","reset_student_password","delete_student","update_student","suspend_user","restore_user"].includes(action)){
   if(!userId||userId===authData.user.id)return respond({error:"Invalid student account."},400);
   const {data:target,error:te}=await admin.from("profiles").select("id,role,username,account_status").eq("id",userId).maybeSingle();
   if(te)throw te;if(!target||target.role!=="student")return respond({error:"Only student accounts can be managed here."},404);
   if(action==="approve_student"||action==="reject_student"){
    if(target.account_status!=="pending")return respond({error:"This registration has already been reviewed."},409);
    const status=action==="approve_student"?"approved":"rejected";
    const reviewNote=status==="rejected"?String(body.reason??"").trim():null;
    if(status==="rejected"&&(reviewNote.length<3||reviewNote.length>1000))return respond({error:"Enter a rejection reason between 3 and 1000 characters."},400);
    const {data:reviewed,error}=await admin.from("profiles").update({
     account_status:status,
     account_review_note:reviewNote
    }).eq("id",userId).eq("account_status","pending").select("id").maybeSingle();
    if(error)throw error;
    if(!reviewed)return respond({error:"This registration has already been reviewed."},409);
    await admin.from("audit_logs").insert({
     actor_id:authData.user.id,
     action:status==="approved"?"student_approved":"student_rejected",
     entity_type:"profile",
     entity_id:userId,
     details:{username:target.username,reason:reviewNote}
    });
    return respond({success:true,account_status:status});
   }
   if(action==="reset_student_password"){
    const password=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>"ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*"[b%63]).join("");
    const {error}=await admin.auth.admin.updateUserById(userId,{password});if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_password_reset",entity_type:"profile",entity_id:userId,details:{username:target.username}});
    return respond({success:true,temporary_password:password});
   }
   if(action==="delete_student"){
    const [payments,subs,entitlements]=await Promise.all([
     admin.from("payment_requests").select("id",{count:"exact",head:true}).eq("student_id",userId),
     admin.from("subscriptions").select("id",{count:"exact",head:true}).eq("student_id",userId),
     admin.from("course_entitlements").select("id",{count:"exact",head:true}).eq("student_id",userId)
    ]);
    if(payments.error)throw payments.error;if(subs.error)throw subs.error;if(entitlements.error)throw entitlements.error;
    if((payments.count??0)+(subs.count??0)+(entitlements.count??0)>0)return respond({error:"This student has payment or course records. Suspend the account instead so financial and learning records remain intact."},409);
    const {error}=await admin.auth.admin.deleteUser(userId);if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_deleted",entity_type:"profile",entity_id:userId,details:{username:target.username}});
    return respond({success:true});
   }
   if(action==="update_student"){
    const fullName=String(body.full_name??"").trim(),username=String(body.username??"").trim().toLowerCase();
    if(fullName.length<2||fullName.length>100)return respond({error:"Enter a valid student name."},400);
    if(!/^[a-z0-9_]{3,24}$/.test(username))return respond({error:"Enter a valid username (3–24 letters, numbers or underscores)."},400);
    const {data:conflict,error:ce}=await admin.from("profiles").select("id").eq("username",username).neq("id",userId).maybeSingle();if(ce)throw ce;if(conflict)return respond({error:"That username is already in use."},409);
    const {error}=await admin.from("profiles").update({full_name:fullName,username}).eq("id",userId);if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:"student_profile_updated",entity_type:"profile",entity_id:userId,details:{full_name:fullName,username}});
    return respond({success:true});
   }
   if(action==="suspend_user"||action==="restore_user"){
    const {error}=await admin.auth.admin.updateUserById(userId,{ban_duration:action==="suspend_user"?"876000h":"none"});if(error)throw error;
    await admin.from("audit_logs").insert({actor_id:authData.user.id,action:action==="suspend_user"?"student_suspended":"student_restored",entity_type:"profile",entity_id:userId,details:{}});
    return respond({success:true});
   }
  }
  return respond({error:"Unsupported administrator action."},400);
 }catch(error){console.error("admin-users error",error);return respond({error:error instanceof Error?error.message:"Administrator operation failed."},500)}
});