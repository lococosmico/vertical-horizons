import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliEnvironment = process.argv.find((arg) => arg.startsWith('--env='))?.slice('--env='.length);
if (cliEnvironment && process.env.VH_ENV && process.env.VH_ENV !== cliEnvironment) {
  throw new Error('--env and VH_ENV select different environments.');
}
if (cliEnvironment) process.env.VH_ENV = cliEnvironment;
const envFile = process.env.VH_ENV === 'test' ? '../.env.test.local' : '../.env.production.local';
try {
  const envText = await readFile(new URL(envFile, import.meta.url), 'utf8');
  for (const row of envText.split(/\r?\n/)) {
    const match = row.match(/^\s*(VH_ENV|SUPABASE_(?:TEST|PRODUCTION)_(?:URL|PROJECT_REF|PUBLISHABLE_KEY))\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const environment = process.env.VH_ENV?.trim().toLowerCase();
if (!['test', 'production'].includes(environment)) {
  throw new Error('Set VH_ENV=test or VH_ENV=production explicitly. No app bundle was produced.');
}
const prefix = environment === 'test' ? 'SUPABASE_TEST' : 'SUPABASE_PRODUCTION';
const url = process.env[`${prefix}_URL`]?.trim();
const projectRef = process.env[`${prefix}_PROJECT_REF`]?.trim();
const key = process.env[`${prefix}_PUBLISHABLE_KEY`]?.trim();
const testRef = 'rstclmqbwvyezlmyhqxb';
const missing = [`${prefix}_URL`, `${prefix}_PROJECT_REF`, `${prefix}_PUBLISHABLE_KEY`].filter((name) => !process.env[name]?.trim());
if (missing.length) throw new Error(`Missing ${missing.join(', ')} for ${environment.toUpperCase()} build. No app bundle was produced.`);
const parseProjectUrl = (value) => {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port || parsed.pathname !== '/' || parsed.search || parsed.hash) return null;
    const match = parsed.hostname.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    return match?.[1] || null;
  } catch { return null; }
};
const urlRef = url ? parseProjectUrl(url) : null;
let jwtRole = '';
if (key?.split('.').length === 3) {
  try { jwtRole = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8')).role || ''; } catch { /* Publishable keys are not JWTs. */ }
}
const isPublicKey = key?.startsWith('sb_publishable_') || jwtRole === 'anon';
const isSecret = key?.startsWith('sb_secret_') || jwtRole === 'service_role';
if (!url || !projectRef || !isPublicKey || !urlRef || urlRef !== projectRef || !/^[a-z0-9-]{10,}$/i.test(projectRef) || isSecret) {
  throw new Error(`${prefix}_URL, ${prefix}_PROJECT_REF and ${prefix}_PUBLISHABLE_KEY must identify the same Supabase project and use a public publishable/anon key.`);
}
if (environment === 'test' && (projectRef !== testRef || url !== `https://${testRef}.supabase.co`)) {
  throw new Error('TEST builds are pinned to https://rstclmqbwvyezlmyhqxb.supabase.co (project rstclmqbwvyezlmyhqxb).');
}

const productionRef = 'khrzxyvkxhqagwxqxnqp';
if (environment === 'production' && (projectRef !== productionRef || url !== 'https://' + productionRef + '.supabase.co')) {
  throw new Error('PRODUCTION builds are pinned to the Vertical Horizons production project. Check SUPABASE_PRODUCTION_URL and SUPABASE_PRODUCTION_PROJECT_REF.');
}


const output = environment === 'test' ? '../my-progress/assets/app.test.js' : '../my-progress/assets/app.js';
const outputPath = resolve(fileURLToPath(new URL('.', import.meta.url)), output);
const entryPoint = resolve(fileURLToPath(new URL('.', import.meta.url)), '../src/my-progress/main.js');
await mkdir(dirname(outputPath), { recursive: true });
await build({
  entryPoints: [entryPoint],
  outfile: outputPath,
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  sourcemap: false,
  define: {
    __VH_ENV__: JSON.stringify(environment),
    __SUPABASE_URL__: JSON.stringify(url.replace(/\/$/, '')),
    __SUPABASE_PUBLISHABLE_KEY__: JSON.stringify(key),
  },
});
console.log(`Built My Progress for ${environment.toUpperCase()} at ${outputPath}. The project URL and publishable key are public by design.`);
