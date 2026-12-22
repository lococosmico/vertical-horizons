import test from 'node:test';
import assert from 'node:assert/strict';
import { getAuthRedirectUrl, getPostLoginDestination } from '../src/my-progress/auth-redirects.js';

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


test('login preserves a valid one-time invitation for either app in the same origin', () => {
  const token = 'a'.repeat(64);
  for (const page of ['climbing/index.html','app.html']) {
    const next = page + '?invite=' + token;
    assert.equal(
      getPostLoginDestination('?next=' + encodeURIComponent(next), 'https://verticalhorizons.ch/my-progress/login.html'),
      '/my-progress/' + page + '?invite=' + token,
    );
  }
  assert.equal(getPostLoginDestination('', 'https://verticalhorizons.ch/my-progress/login.html'), 'app.html');
});

test('login rejects external, unrelated, malformed or ambiguous next destinations', () => {
  const token = 'a'.repeat(64);
  const current = 'https://verticalhorizons.ch/my-progress/login.html';
  const cases = [
    'https://evil.example/climbing/index.html?invite=' + token,
    '//evil.example/climbing/index.html?invite=' + token,
    '../index.html',
    'app.html',
    'app.html?invite=short',
    'climbing/index.html?invite=short',
    'climbing/index.html?invite=' + token + '&redirect=https://evil.example',
    'climbing/index.html?invite=' + token + '&invite=' + token,
    'climbing/index.html?invite=' + token + '#external',
  ];
  for (const next of cases) {
    assert.equal(getPostLoginDestination('?next=' + encodeURIComponent(next), current), 'app.html', next);
  }
});
