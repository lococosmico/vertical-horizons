import { build } from 'esbuild';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = process.argv.find((arg) => arg.startsWith('--env='))?.slice(6);
if (cli && process.env.VH_ENV && process.env.VH_ENV !== cli) {
  throw new Error('Conflicting build environments.');
}
if (cli) process.env.VH_ENV = cli;

const envFile = process.env.VH_ENV === 'test' ? '../.env.test.local' : '../.env.production.local';
try {
  const source = await readFile(new URL(envFile, import.meta.url), 'utf8');
  for (const row of source.split(/\r?\n/)) {
    const match = row.match(/^\s*(VH_ENV|SUPABASE_(?:TEST|PRODUCTION)_(?:URL|PROJECT_REF|PUBLISHABLE_KEY)|VAPID_PUBLIC_KEY)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const environment = process.env.VH_ENV?.trim().toLowerCase();
if (!['test', 'production'].includes(environment)) {
  throw new Error('Set VH_ENV=test or VH_ENV=production explicitly.');
}

const prefix = environment === 'test' ? 'SUPABASE_TEST' : 'SUPABASE_PRODUCTION';
const url = process.env[prefix + '_URL']?.trim();
const ref = process.env[prefix + '_PROJECT_REF']?.trim();
const key = process.env[prefix + '_PUBLISHABLE_KEY']?.trim();
const missing = [prefix + '_URL', prefix + '_PROJECT_REF', prefix + '_PUBLISHABLE_KEY'].filter((name) => !process.env[name]?.trim());
if (missing.length) throw new Error('Missing ' + missing.join(', ') + '.');

const parsed = new URL(url);
const urlRef = parsed.hostname.match(environment === 'test' ? /^([a-z0-9-]+)\.invalid$/i : /^([a-z0-9-]+)\.supabase\.co$/i)?.[1] || null;
let jwtRole = '';
if (key?.split('.').length === 3) {
  try { jwtRole = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8')).role || ''; } catch {}
}
const publicKey = key?.startsWith('sb_publishable_') || jwtRole === 'anon';
const secretKey = key?.startsWith('sb_secret_') || jwtRole === 'service_role';
if (parsed.protocol !== 'https:' || parsed.pathname !== '/' || parsed.search || parsed.hash || urlRef !== ref || !publicKey || secretKey) {
  throw new Error('Build must use a matching Supabase project URL and a public publishable/anon key.');
}
const testRef = 'vh-test-preview';
const productionRef = 'khrzxyvkxhqagwxqxnqp';
if (environment === 'test' && (ref !== testRef || url !== 'https://' + testRef + '.invalid')) {
  throw new Error('TEST build is pinned to the non-routable local mock https://vh-test-preview.invalid.');
}
if (environment === 'production' && (ref !== productionRef || url !== 'https://' + productionRef + '.supabase.co')) {
  throw new Error('PRODUCTION build is pinned to the Vertical Horizons production project.');
}

const base = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const output = resolve(base, 'my-progress/climbing/assets', environment === 'test' ? 'app.test.js' : 'app.js');
const entry = resolve(base, 'src/climbing/main.js');
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY?.trim() || '';
await mkdir(dirname(output), { recursive: true });
await build({
  entryPoints: [entry],
  outfile: output,
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  sourcemap: false,
  define: {
    __VH_ENV__: JSON.stringify(environment),
    __SUPABASE_URL__: JSON.stringify(url.replace(/\/$/, '')),
    __SUPABASE_PUBLISHABLE_KEY__: JSON.stringify(key),
    VAPID_PUBLIC_KEY: JSON.stringify(vapidPublicKey),
  },
});
console.log('Built Climbing Beta for ' + environment.toUpperCase() + ' (' + output + ').');
