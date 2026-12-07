import test from 'node:test';
import assert from 'node:assert/strict';
import { getAuthRedirectUrl } from '../src/my-progress/auth-redirects.js';

test('production auth callbacks always use the public HTTPS website', () => {
  assert.equal(
    getAuthRedirectUrl('reset.html', 'production', 'http://localhost:3000'),
    'https://verticalhorizons.ch/my-progress/reset.html',
  );
  assert.equal(
    getAuthRedirectUrl('app.html', 'production', 'https://verticalhorizons.ch'),
    'https://verticalhorizons.ch/my-progress/app.html',
  );
  assert.equal(
    getAuthRedirectUrl('login.html', 'production', 'http://127.0.0.1:8000'),
    'https://verticalhorizons.ch/my-progress/login.html',
  );
});

test('TEST auth callbacks stay within the isolated localhost preview', () => {
  assert.equal(
    getAuthRedirectUrl('reset.html', 'test', 'http://localhost:8000'),
    'http://localhost:8000/my-progress/reset.html',
  );
  assert.equal(
    getAuthRedirectUrl('app.html', 'test', 'http://localhost:8000'),
    'http://localhost:8000/my-progress/app.html',
  );
});

test('unknown pages and origins outside the active environment are rejected', () => {
  assert.throws(() => getAuthRedirectUrl('../index.html', 'production', 'https://verticalhorizons.ch'), TypeError);
  assert.throws(() => getAuthRedirectUrl('reset.html', 'test', 'http://localhost:3000'), TypeError);
  assert.throws(() => getAuthRedirectUrl('reset.html', 'test', 'https://verticalhorizons.ch'), TypeError);
  assert.throws(() => getAuthRedirectUrl('reset.html', 'unknown', 'https://verticalhorizons.ch'), TypeError);
});
