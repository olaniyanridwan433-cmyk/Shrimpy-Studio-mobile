import test from 'node:test';
import assert from 'node:assert/strict';
import { base64UrlDecode, decodeJwtPayload, isTokenExpired } from '../src/auth/token.js';

const b64url = (obj) => Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)).toString('base64url');
const jwt = (payload) => `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url(payload)}.signature`;
const now = Date.now();
const sec = (ms) => Math.floor(ms / 1000);

test('base64UrlDecode matches Buffer for url-safe input and missing padding', () => {
  for (const s of ['a', 'ab', 'abc', 'hello world?>~', '{"sub":"123","role":"admin"}']) {
    assert.equal(base64UrlDecode(Buffer.from(s).toString('base64url')), s);
  }
});

test('decodeJwtPayload reads claims and rejects garbage', () => {
  const p = decodeJwtPayload(jwt({ sub: 'u1', role: 'user', exp: sec(now) + 3600 }));
  assert.equal(p.sub, 'u1');
  assert.equal(decodeJwtPayload('not-a-token'), null);
  assert.equal(decodeJwtPayload('a.b'), null);
  assert.equal(decodeJwtPayload('a.!!!.c'), null);
  assert.equal(decodeJwtPayload(undefined), null);
});

test('valid token is not expired; past exp is expired', () => {
  assert.equal(isTokenExpired(jwt({ exp: sec(now) + 3600 }), now), false);
  assert.equal(isTokenExpired(jwt({ exp: sec(now) - 5 }), now), true);
});

test('token expiring within the leeway counts as expired', () => {
  assert.equal(isTokenExpired(jwt({ exp: sec(now) + 5 }), now, 10), true);
  assert.equal(isTokenExpired(jwt({ exp: sec(now) + 60 }), now, 10), false);
});

test('token without a numeric exp claim is treated as expired', () => {
  assert.equal(isTokenExpired(jwt({ sub: 'u1' }), now), true);
  assert.equal(isTokenExpired(jwt({ exp: 'soon' }), now), true);
  assert.equal(isTokenExpired('garbage', now), true);
});

test('handles non-ASCII claims', () => {
  assert.equal(decodeJwtPayload(jwt({ name: 'Zoë ✨', exp: 1 })).name, 'Zoë ✨');
});
