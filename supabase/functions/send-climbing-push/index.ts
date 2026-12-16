import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import webpush from "npm:web-push@3.6.7";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer "))return json({error:"Authentication required"},401);
 const url=Deno.env.get("SUPABASE_URL")||"";
 const anon=Deno.env.get("SUPABASE_ANON_KEY")||"";
 const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
 const publicKey=Deno.env.get("VAPID_PUBLIC_KEY")||"";
 const privateKey=Deno.env.get("VAPID_PRIVATE_KEY")||"";
 const subject=Deno.env.get("VAPID_SUBJECT")||"mailto:contact@verticalhorizons.ch";
 if(!url||!anon||!service)return json({error:"Supabase function environment is incomplete"},503);
 if(!publicKey||!privateKey)return json({error:"Web Push is not configured. Add VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to Edge Function secrets."},503);
 const token=auth.slice(7);
 const authClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user},error:authError}=await authClient.auth.getUser(token);
 if(authError||!user)return json({error:"Invalid session"},401);
 let messageId:string;
 try{const body=await req.json();messageId=String(body.message_id||"");}catch{return json({error:"Invalid JSON"},400);}
 if(!/^[0-9a-f-]{36}$/i.test(messageId))return json({error:"Invalid message id"},400);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:message,error:messageError}=await admin.from("climb_chat_messages").select("id,thread_id,sender_id,body,created_at").eq("id",messageId).maybeSingle();
 if(messageError||!message||message.sender_id!==user.id)return json({error:"Message not found or not sent by this user"},403);
 const {data:thread,error:threadError}=await admin.from("climb_chat_threads").select("user_a,user_b").eq("id",message.thread_id).single();
 if(threadError||!thread||![thread.user_a,thread.user_b].includes(user.id))return json({error:"Conversation access denied"},403);
 const recipient=thread.user_a===user.id?thread.user_b:thread.user_a;
 const {data:notice}=await admin.from("climb_notifications").select("id,title,body,target_path").eq("user_id",recipient).eq("entity_id",message.id).maybeSingle();
 if(!notice)return json({sent:0,reason:"No recipient notification"});
 const {data:subs,error:subsError}=await admin.from("climb_push_subscriptions").select("id,endpoint,subscription").eq("user_id",recipient);
 if(subsError)return json({error:"Could not load subscriptions"},500);
 if(!subs?.length)return json({sent:0,reason:"No push subscription"});
 try{webpush.setVapidDetails(subject,publicKey,privateKey);}catch{return json({error:"VAPID keys are invalid"},500);}
 const payload=JSON.stringify({title:notice.title,body:notice.body,url:"./"+(notice.target_path||"index.html"),tag:"vh-chat-"+message.thread_id});
 let sent=0,expired=0;
 for(const sub of subs){
  try{await webpush.sendNotification(sub.subscription,payload,{TTL:60*60});sent++;}
  catch(error){
   const status=Number((error as {statusCode?:number}).statusCode||0);
   if(status===404||status===410){await admin.from("climb_push_subscriptions").delete().eq("id",sub.id);expired++;}
  }
 }
 return json({sent,expired});
});
