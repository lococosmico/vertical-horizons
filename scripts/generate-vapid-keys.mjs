#!/usr/bin/env node
import { generateKeyPairSync } from 'node:crypto';

const subject = String(process.argv[2] || '').trim();
if (!subject || !(subject.startsWith('mailto:') || subject.startsWith('https://'))) {
  console.error('Usage: node scripts/generate-vapid-keys.mjs mailto:admin@your-domain.ch');
  process.exit(1);
}

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pub = publicKey.export({ format: 'jwk' });
const priv = privateKey.export({ format: 'jwk' });
const publicBytes = Buffer.concat([
  Buffer.from([0x04]),
  Buffer.from(pub.x, 'base64url'),
  Buffer.from(pub.y, 'base64url')
]);

console.log('\nVAPID values — copy them directly to Supabase Edge Function Secrets.\n');
console.log('VAPID_PUBLIC_KEY=' + publicBytes.toString('base64url'));
console.log('VAPID_PRIVATE_KEY=' + priv.d);
console.log('VAPID_SUBJECT=' + subject);
console.log('\nIMPORTANT: keep VAPID_PRIVATE_KEY private. Do not commit it or send it in chat.\n');
