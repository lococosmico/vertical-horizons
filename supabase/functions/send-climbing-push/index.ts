import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import webpush from "npm:web-push@3.6.7";
import { corsHeadersFor } from "../_shared/cors.ts";

const json=(body:unknown,status=200,headers:Record<string,string>={})=>new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 const cors=corsHeadersFor(req.headers.get("origin")||"");
 if(!cors)return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405,cors);
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer "))return json({error:"Authentication required"},401,cors);
 const url=Deno.env.get("SUPABASE_URL")||"";
 const anon=Deno.env.get("SUPABASE_ANON_KEY")||"";
 const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
 const publicKey=Deno.env.get("VAPID_PUBLIC_KEY")||"";
 const privateKey=Deno.env.get("VAPID_PRIVATE_KEY")||"";
 const subject=Deno.env.get("VAPID_SUBJECT")||"mailto:contact@verticalhorizons.ch";
 if(!url||!anon||!service)return json({error:"Supabase function environment is incomplete"},503,cors);
 if(!publicKey||!privateKey)return json({error:"Web Push is not configured. Add VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to Edge Function secrets."},503,cors);
 const token=auth.slice(7);
 const authClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:authError}=await authClient.auth.getUser(token);
 if(authError||!user)return json({error:"Invalid session"},401,cors);
 let body:{message_id?:string;meetup_id?:string};
 try{body=await req.json();}catch{return json({error:"Invalid JSON"},400,cors);}
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:senderMember}=await admin.from("climb_beta_members").select("user_id").eq("user_id",user.id).maybeSingle();
 const {data:senderLegal}=await admin.rpc("has_current_legal_acceptance",{target_user:user.id});
 if(!senderMember||!senderLegal)return json({error:"Active beta membership and current legal acceptance required"},403,cors);
 let recipient:string|null=null,notice:{id:string;title:string;body:string;target_path:string;push_sent_at:string|null}|null=null,tag="vh-climbing";
 if(body.message_id&&/^[0-9a-f-]{36}$/i.test(body.message_id)){
  const {data:message,error:messageError}=await admin.from("climb_chat_messages").select("id,thread_id,sender_id").eq("id",body.message_id).maybeSingle();
  if(messageError||!message||message.sender_id!==user.id)return json({error:"Message not found or not sent by this user"},403,cors);
  const {data:thread,error:threadError}=await admin.from("climb_chat_threads").select("user_a,user_b").eq("id",message.thread_id).single();
  if(threadError||!thread||![thread.user_a,thread.user_b].includes(user.id))return json({error:"Conversation access denied"},403,cors);
  recipient=thread.user_a===user.id?thread.user_b:thread.user_a;tag="vh-chat-"+message.thread_id;
  const {data}=await admin.from("climb_notifications").select("id,title,body,target_path,push_sent_at").eq("user_id",recipient).eq("entity_id",message.id).maybeSingle();notice=data;
 }else if(body.meetup_id&&/^[0-9a-f-]{36}$/i.test(body.meetup_id)){
  const {data:attendance}=await admin.from("climb_meetup_attendees").select("meetup_id,user_id").eq("meetup_id",body.meetup_id).eq("user_id",user.id).maybeSingle();
  if(!attendance)return json({error:"You are not a participant in this meetup"},403,cors);
  const {data:meetup}=await admin.from("climb_meetups").select("id,user_id").eq("id",body.meetup_id).maybeSingle();
  if(!meetup)return json({error:"Meetup not found"},404,cors);
  recipient=meetup.user_id;tag="vh-meetup-"+meetup.id;
  const {data}=await admin.from("climb_notifications").select("id,title,body,target_path,push_sent_at").eq("user_id",recipient).eq("actor_id",user.id).eq("entity_id",meetup.id).eq("notification_type","meetup_join").maybeSingle();notice=data;
 }else return json({error:"Provide a valid message_id or meetup_id"},400,cors);
 if(!recipient||!notice)return json({sent:0,reason:"No recipient notification"},200,cors);
 if(notice.push_sent_at)return json({sent:0,reason:"Push already delivered for this notification"},200,cors);
 const {data:activeMember}=await admin.from("climb_beta_members").select("user_id").eq("user_id",recipient).maybeSingle();
 if(!activeMember)return json({sent:0,reason:"Recipient is no longer a beta member"},200,cors);
 const {data:legal,error:legalError}=await admin.rpc("has_current_legal_acceptance",{target_user:recipient});
 if(legalError||!legal)return json({sent:0,reason:"Recipient has no current legal acceptance"},200,cors);
 const {data:settings}=await admin.from("climb_push_settings").select("vapid_public_key").eq("id",1).maybeSingle();
 if(settings?.vapid_public_key!==publicKey)return json({error:"The VAPID public key does not match the key configured in the app."},503,cors);
 const {data:subs,error:subsError}=await admin.from("climb_push_subscriptions").select("id,endpoint,subscription").eq("user_id",recipient);
 if(subsError)return json({error:"Could not load subscriptions"},500,cors);
 if(!subs?.length)return json({sent:0,reason:"No push subscription"},200,cors);
 try{webpush.setVapidDetails(subject,publicKey,privateKey);}catch{return json({error:"VAPID keys are invalid"},500,cors);}
 const payload=JSON.stringify({title:notice.title,body:notice.body,url:"./"+(notice.target_path||"index.html"),tag});
 let sent=0,expired=0;
 for(const sub of subs){
  try{await webpush.sendNotification(sub.subscription,payload,{TTL:60*60});sent++;}
  catch(error){
   const status=Number((error as {statusCode?:number}).statusCode||0);
   if(status===404||status===410){await admin.from("climb_push_subscriptions").delete().eq("id",sub.id);expired++;}
  }
 }
 if(sent>0)await admin.from("climb_notifications").update({push_sent_at:new Date().toISOString()}).eq("id",notice.id).is("push_sent_at",null);
 return json({sent,expired},200,cors);
});
