import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeadersFor=(origin:string):Record<string,string>|null=>{
  if(origin!=='https://verticalhorizons.ch')return null;
  return {
    'Access-Control-Allow-Origin':origin,
    'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Vary':'Origin'
  };
};
const json=(body:unknown,status:number,headers:Record<string,string>)=>new Response(JSON.stringify(body),{status,headers:{...headers,'Content-Type':'application/json'}});
const sha256=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(v=>v.toString(16).padStart(2,'0')).join('');
const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]||char));
const purposes=new Set(['personal_tracking','training','coaching','community','guide','other']);
const purposeLabels:Record<string,string>={personal_tracking:'Suivi personnel',training:'Entraînement',coaching:'Suivi coaching',community:'Communauté Beta Climbing',guide:'Guide, secteurs et voies',other:'Autre'};

Deno.serve(async request=>{
  const origin=request.headers.get('origin')||'';
  const cors=corsHeadersFor(origin);
  if(!cors)return new Response('Origin not allowed',{status:403});
  if(request.method==='OPTIONS')return new Response('ok',{headers:cors});
  if(request.method!=='POST')return new Response('Method not allowed',{status:405,headers:cors});

  let body:{display_name?:unknown;email?:unknown;purpose?:unknown;details?:unknown;website?:unknown};
  try{body=await request.json();}catch{return json({error:'Requête invalide.'},400,cors);}
  // Quietly accept the honeypot without storing or notifying.
  if(typeof body.website==='string'&&body.website.trim())return json({received:true,emailSent:true},202,cors);

  const displayName=typeof body.display_name==='string'?body.display_name.trim():'';
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
  const selectedPurposes=Array.isArray(body.purpose)?body.purpose:(typeof body.purpose==='string'?[body.purpose]:[]);
  const validPurposes=selectedPurposes.filter((value):value is string=>typeof value==='string'&&purposes.has(value));
  const uniquePurposes=[...new Set(validPurposes)];
  const details=typeof body.details==='string'?body.details.trim():'';
  if(displayName.length<1||displayName.length>100||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||uniquePurposes.length<1||uniquePurposes.length!==selectedPurposes.length||details.length>2000)
    return json({error:'Vérifiez votre nom, votre adresse e-mail et la finalité de la demande.'},400,cors);

  const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!url||!service)return json({error:'Le service de demande d’accès n’est pas configuré.'},503,cors);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const ip=(request.headers.get('cf-connecting-ip')||request.headers.get('x-forwarded-for')?.split(',')[0]||'unknown').trim();
  const rateSalt=Deno.env.get('ACCESS_REQUEST_RATE_SALT')||url;
  const ipHash=await sha256(ip+'|'+rateSalt);
  const hourAgo=new Date(Date.now()-60*60*1000).toISOString();
  const dayAgo=new Date(Date.now()-24*60*60*1000).toISOString();

  const [{data:recentIp,error:ipError},{data:recentEmail,error:emailError},{data:pending,error:pendingError}]=await Promise.all([
    admin.from('app_access_requests').select('id').eq('ip_hash',ipHash).gte('created_at',hourAgo).limit(3),
    admin.from('app_access_requests').select('id').eq('email_normalized',email).gte('created_at',dayAgo).limit(1),
    admin.from('app_access_requests').select('id').eq('email_normalized',email).eq('status','pending').limit(1)
  ]);
  if(ipError||emailError||pendingError)return json({error:'Impossible de vérifier la demande. Réessayez plus tard.'},503,cors);
  if((recentIp||[]).length>=3||(recentEmail||[]).length>0)return json({error:'Trop de demandes récentes. Réessayez plus tard.'},429,cors);
  if((pending||[]).length)return json({error:'Une demande est déjà en attente pour cette adresse e-mail.'},409,cors);

  const {data:stored,error:insertError}=await admin.from('app_access_requests').insert({
    display_name:displayName,email_normalized:email,purpose:uniquePurposes.join(','),details:details||null,ip_hash:ipHash
  }).select('id,created_at').single();
  if(insertError||!stored)return json({error:'La demande n’a pas pu être enregistrée. Réessayez plus tard.'},503,cors);

  const apiKey=Deno.env.get('RESEND_API_KEY');
  const from=Deno.env.get('VH_EMAIL_FROM');
  if(!apiKey||!from){
    console.error('Access request email not sent: RESEND_API_KEY or VH_EMAIL_FROM is missing.');
    return json({received:true,emailSent:false,emailStatus:'not_configured',requestId:stored.id},202,cors);
  }

  const subject='Demande d’invitation My Progress / Beta Climbing';
  const plain=[
    'Nouvelle demande d’accès Vertical Horizons',
    'Nom : '+displayName,
    'E-mail : '+email,
    'Finalités : '+uniquePurposes.map(purpose=>purposeLabels[purpose]||purpose).join(', '),
    'Précisions : '+(details||'Aucune'),
    'Date : '+stored.created_at,
    'Référence : '+stored.id
  ].join('\n');
  const purposesText=uniquePurposes.map(purpose=>purposeLabels[purpose]||purpose).join(', ');
  const html='<h2>Nouvelle demande d’accès Vertical Horizons</h2><p><strong>Nom :</strong> '+escapeHtml(displayName)+'</p><p><strong>E-mail :</strong> '+escapeHtml(email)+'</p><p><strong>Finalités :</strong> '+escapeHtml(purposesText)+'</p><p><strong>Précisions :</strong><br>'+escapeHtml(details||'Aucune').replace(/\\n/g,'<br>')+'</p><p><strong>Date :</strong> '+escapeHtml(stored.created_at)+'</p><p><strong>Référence :</strong> '+escapeHtml(stored.id)+'</p>';
  try{
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',
      headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
      body:JSON.stringify({from,to:['contact@verticalhorizons.ch'],reply_to:email,subject,text:plain,html})
    });
    if(!response.ok){
      const providerMessage=(await response.text()).slice(0,1000);
      console.error('Access request email provider rejected the message:',response.status,providerMessage);
      return json({received:true,emailSent:false,emailStatus:'provider_rejected',requestId:stored.id},202,cors);
    }
    return json({received:true,emailSent:true,emailStatus:'sent',requestId:stored.id},202,cors);
  }catch(error){
    console.error('Access request email delivery failed:',String(error).slice(0,500));
    return json({received:true,emailSent:false,emailStatus:'delivery_error',requestId:stored.id},202,cors);
  }
});
