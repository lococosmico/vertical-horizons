import { execFileSync } from 'node:child_process';

const output=execFileSync('npx',['supabase','status','--output','env'],{encoding:'utf8'});
const env={};
for(const line of output.split(/\r?\n/)){
  const match=line.match(/^([A-Z0-9_]+)=(.*)$/);
  if(!match)continue;
  env[match[1]]=match[2].trim().replace(/^["']|["']$/g,'');
}
const apiUrl=env.API_URL||env.SUPABASE_URL||'http://127.0.0.1:54321';
const apiKey=env.ANON_KEY||env.PUBLISHABLE_KEY||env.SUPABASE_ANON_KEY;
if(!apiKey)throw new Error('Supabase local status did not expose a publishable/anon key.');

const response=await fetch(apiUrl.replace(/\/$/,'')+'/auth/v1/signup',{
  method:'POST',
  headers:{apikey:apiKey,Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
  body:JSON.stringify({
    email:'invite-gate-no-token@example.invalid',
    password:'Test-only-NotARealPassword-2026!',
    data:{display_name:'Invite gate integration test',legal_accepted:true}
  })
});
const body=await response.text();
if(response.ok)throw new Error('Public Auth signup unexpectedly succeeded without an invitation token.');
if(!/invitation|database error saving new user/i.test(body))
  throw new Error('Signup was rejected, but not by the invitation gate (HTTP '+response.status+').');
process.stdout.write('Public Auth signup without an invitation was rejected by the database trigger.\n');
