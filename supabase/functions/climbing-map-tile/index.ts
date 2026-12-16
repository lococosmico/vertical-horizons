import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeadersFor } from "../_shared/cors.ts";

const json=(body:unknown,status=200,headers:Record<string,string>={})=>new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 const cors=corsHeadersFor(req.headers.get("origin")||"");
 if(!cors)return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405,cors);
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer "))return json({error:"Authentication required"},401,cors);
 const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
 if(!url||!anon||!service)return json({error:"Supabase function environment is incomplete"},503,cors);
 const token=auth.slice(7),authClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:authError}=await authClient.auth.getUser(token);
 if(authError||!user)return json({error:"Invalid session"},401,cors);
 let body:{pack_id?:string;z?:number;x?:number;y?:number;tile_url?:string};
 try{body=await req.json();}catch{return json({error:"Invalid JSON"},400,cors);}
 const {pack_id,z,x,y}=body;let tileUrl:URL;try{tileUrl=new URL(String(body.tile_url||''));}catch{return json({error:"Invalid tile URL"},400,cors);}
 const pathParts=tileUrl.pathname.split('/'),tilePathValid=tileUrl.origin==='https://tiles.openfreemap.org'&&!tileUrl.search&&((pathParts.length===5&&pathParts[1]==='planet'&&pathParts[2]===String(z)&&pathParts[3]===String(x)&&pathParts[4]===String(y)+'.pbf')||(pathParts.length===6&&pathParts[1]==='planet'&&/^[A-Za-z0-9_-]+$/.test(pathParts[2])&&pathParts[3]===String(z)&&pathParts[4]===String(x)&&pathParts[5]===String(y)+'.pbf'));
 if(!pack_id||!/^[0-9a-f-]{36}$/i.test(pack_id)||!Number.isInteger(z)||!Number.isInteger(x)||!Number.isInteger(y)||z<7||z>14||x<0||y<0||x>=2**z||y>=2**z||!tilePathValid)
  return json({error:"Invalid offline tile request"},400,cors);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:pack,error:packError}=await admin.from("climb_offline_map_packs").select("id,user_id,status").eq("id",pack_id).maybeSingle();
 if(packError||!pack||pack.user_id!==user.id||pack.status!=="downloading")return json({error:"Offline map pack not found"},403,cors);
 const {data:member}=await admin.from("climb_beta_members").select("user_id").eq("user_id",user.id).maybeSingle();
 const {data:legal}=await admin.rpc("has_current_legal_acceptance",{target_user:user.id});
 if(!member||!legal)return json({error:"Active beta membership required"},403,cors);
 const {data:reserved,error:reserveError}=await admin.rpc("reserve_climbing_offline_map_tile",{p_pack_id:pack_id});
 if(reserveError||reserved!==true)return json({error:"The offline pack has reached its tile or size limit"},429,cors);
 try{
  const upstream=await fetch(tileUrl.href,{
   headers:{'User-Agent':'VerticalHorizonsClimbingBeta/1.0 (+https://verticalhorizons.ch; contact:contact@verticalhorizons.ch)','Accept':'application/x-protobuf'}
  });
  if(!upstream.ok){await admin.rpc("release_climbing_offline_map_tile",{p_pack_id:pack_id});return json({error:`OpenFreeMap tile request failed (${upstream.status})`},502,cors);}
  const bytes=await upstream.arrayBuffer();
  const {data:recorded,error:recordError}=await admin.rpc("record_climbing_offline_map_tile",{p_pack_id:pack_id,p_byte_count:bytes.byteLength});
  if(recordError||recorded!==true){await admin.rpc("release_climbing_offline_map_tile",{p_pack_id:pack_id});return json({error:"The 50 MB offline pack limit has been reached"},413,cors);}
  return new Response(bytes,{status:200,headers:{...cors,"Content-Type":"application/x-protobuf","Cache-Control":"public, max-age=86400","X-Content-Type-Options":"nosniff"}});
 }catch(error){
  await admin.rpc("release_climbing_offline_map_tile",{p_pack_id:pack_id});
  return json({error:"Could not download this map tile"},502,cors);
 }
});
