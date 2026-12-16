import { generateKeyPairSync } from 'node:crypto';

const subject = String(process.argv[2] || 'mailto:contact@verticalhorizons.ch').trim();
if (!(subject.startsWith('mailto:') || subject.startsWith('https://'))) throw new Error('VAPID subject must be a mailto: or https:// URL.');

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pub = publicKey.export({ format: 'jwk' });
const priv = privateKey.export({ format: 'jwk' });
const b64 = value => Buffer.from(value, 'base64url').toString('base64url');
const publicBytes = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, 'base64url'), Buffer.from(pub.y, 'base64url')]);
console.log('VAPID_PUBLIC_KEY=' + b64(publicBytes));
console.log('VAPID_PRIVATE_KEY=' + priv.d);
console.log('VAPID_SUBJECT=' + subject);
console.log('\nKeep VAPID_PRIVATE_KEY secret. Never commit it or paste it into the app.');
