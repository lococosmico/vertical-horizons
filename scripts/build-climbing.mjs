import { build } from 'esbuild';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const cli=process.argv.find(x=>x.startsWith('--env='))?.slice(6);
if(cli&&process.env.VH_ENV&&process.env.VH_ENV!==cli)throw new Error('Conflicting build environments.');
if(cli)process.env.VH_ENV=cli;
const envFile=process.env.VH_ENV==='test'?'../.env.test.local':'../.env.production.local';
try{const s=await readFile(new URL(envFile,import.meta.url),'utf8');for(const row of s.split(/\r?\n/)){const m=row.match(/^\s*(VH_ENV|SUPABASE_(?:TEST|PRODUCTION)_(?:URL|PROJECT_REF|PUBLISHABLE_KEY)|VAPID_PUBLIC_KEY)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}}catch(e){if(e.code!=='ENOENT')throw e;}
const environment=process.env.VH_ENV?.trim().toLowerCase();if(!['test','production'].includes(environment))throw new Error('Set VH_ENV=test or VH_ENV=production.');
const vapidPublicKey=process.env.VAPID_PUBLIC_KEY?.trim()||'';
const prefix=environment==='test'?'SUPABASE_TEST':'SUPABASE_PRODUCTION',url=process.env[prefix+'_URL']?.trim(),ref=process.env[prefix+'_PROJECT_REF']?.trim(),key=process.env[prefix+'_PUBLISHABLE_KEY']?.trim();
const missing=[prefix+'_URL',prefix+'_PROJECT_REF',prefix+'_PUBLISHABLE_KEY'].filter(k=>!process.env[k]?.trim());if(missing.length)throw new Error('Missing '+missing.join(', '));
const parsed=new URL(url),urlRef=parsed.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/i)?.[1]||null;
let role='';if(key?.split('.').length===3){try{role=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString('utf8')).role||'';}catch{}}
const publicKey=key?.startsWith('sb_publishable_')||role==='anon',secret=key?.startsWith('sb_secret_')||role==='service_role';
if(parsed.protocol!=='https:'||parsed.pathname!=='/'||parsed.search||parsed.hash||urlRef!==ref||!publicKey||secret)throw new Error('Build must use matching project URL and a public publishable/anon key.');
if(environment==='test'&&(ref!=='rstclmqbwvyezlmyhqxb'||url!=='https://rstclmqbwvyezlmyhqxb.supabase.co'))throw new Error('TEST build is pinned to the dedicated TEST project.');
const productionRef='khrzxyvkxhqagwxqxnqp';if(environment==='production'&&(ref!==productionRef||url!=='https://'+productionRef+'.supabase.co'))throw new Error('PRODUCTION build is pinned to the Vertical Horizons production project. Check SUPABASE_PRODUCTION_URL and SUPABASE_PRODUCTION_PROJECT_REF.');
const base=resolve(fileURLToPath(new URL('.',import.meta.url)),'..'),out=resolve(base,'my-progress/climbing/assets',environment==='test'?'app.test.js':'app.js'),entry=resolve(base,'src/climbing/main.js');
await mkdir(dirname(out),{recursive:true});await build({entryPoints:[entry],outfile:out,bundle:true,format:'iife',target:['es2020'],minify:true,sourcemap:false,define:{__VH_ENV__:JSON.stringify(environment),__SUPABASE_URL__:JSON.stringify(url.replace(/\/$/,'')),__SUPABASE_PUBLISHABLE_KEY__:JSON.stringify(key),VAPID_PUBLIC_KEY:JSON.stringify(vapidPublicKey)}});
console.log('Built Climbing Beta for '+environment.toUpperCase()+'.');
