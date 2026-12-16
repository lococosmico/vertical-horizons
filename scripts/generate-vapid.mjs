import { generateKeyPairSync } from 'node:crypto';

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pub = publicKey.export({ format: 'jwk' });
const priv = privateKey.export({ format: 'jwk' });
const vapidPublicKey = Buffer.concat([
  Buffer.from([4]),
  Buffer.from(pub.x, 'base64url'),
  Buffer.from(pub.y, 'base64url'),
]).toString('base64url');

if (!priv.d || vapidPublicKey.length < 80) throw new Error('Could not generate a valid VAPID key pair.');

console.log('VAPID_PUBLIC_KEY=' + vapidPublicKey);
console.log('VAPID_PRIVATE_KEY=' + priv.d);
console.log('VAPID_SUBJECT=mailto:contact@verticalhorizons.ch');
console.log('');
console.log('Put VAPID_PUBLIC_KEY in .env.production.local (public build setting).');
console.log('Put VAPID_PRIVATE_KEY and VAPID_SUBJECT in Supabase Edge Function Secrets only.');
console.log('Never commit the private key or send it to the browser.');
