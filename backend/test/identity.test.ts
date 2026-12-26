// backend/test/identity.test.ts
//
// Sign-in checks, with locally made keys standing in for Apple, Google and
// Game Center (their key addresses are answered by a fake fetch):
//   npx tsx --test test/identity.test.ts

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createSign, randomBytes, X509Certificate } from 'crypto';
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import jwt from 'jsonwebtoken';

process.env.GOOGLE_SIGNIN_CLIENT_IDS = 'ios-client.apps.googleusercontent.com,web-client.apps.googleusercontent.com';
process.env.APPLE_SIGNIN_AUDIENCES = 'com.banorinc.elsewise';
process.env.APPLE_BUNDLE_ID = 'com.banorinc.elsewise';

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };

// A self-signed certificate standing in for Apple's Game Center one.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gc-'));
fs.writeFileSync(path.join(dir, 'key.pem'), privateKey.export({ format: 'pem', type: 'pkcs8' }));
execFileSync('openssl', ['req', '-new', '-x509', '-key', 'key.pem', '-out', 'cert.der', '-outform', 'DER', '-days', '2', '-subj', '/CN=gc-test'], { cwd: dir });
const certDer = fs.readFileSync(path.join(dir, 'cert.der'));
assert.ok(new X509Certificate(certDer));

const fetched: string[] = [];
globalThis.fetch = (async (url: string | URL) => {
  const u = String(url);
  fetched.push(u);
  if (u === 'https://appleid.apple.com/auth/keys' || u === 'https://www.googleapis.com/oauth2/v3/certs') {
    return new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  }
  if (u.startsWith('https://static.gc.apple.com/')) return new Response(certDer, { status: 200 });
  return new Response('not found', { status: 404 });
}) as typeof fetch;

const token = (claims: object, opts: jwt.SignOptions = {}) =>
  jwt.sign(claims, privateKey, { algorithm: 'RS256', keyid: 'k1', expiresIn: '5m', ...opts });

async function load() {
  return import('../src/services/identity');
}

test('Apple: a real token for this app is accepted', async () => {
  const { verifyIdentity } = await load();
  const id = await verifyIdentity('apple', {
    identityToken: token({ sub: 'apple-123', email: 'a@privaterelay.appleid.com' }, { issuer: 'https://appleid.apple.com', audience: 'com.banorinc.elsewise' }),
    authorizationCode: 'code',
  });
  assert.deepEqual([id.provider, id.subject, id.email, id.authorizationCode], ['apple', 'apple-123', 'a@privaterelay.appleid.com', 'code']);
});

test('Apple: tokens for another app, expired, or forged are refused', async () => {
  const { verifyIdentity, IdentityError } = await load();
  const other = token({ sub: 'x' }, { issuer: 'https://appleid.apple.com', audience: 'com.someone.else' });
  await assert.rejects(verifyIdentity('apple', { identityToken: other }), IdentityError);
  const expired = jwt.sign({ sub: 'x', exp: Math.floor(Date.now() / 1000) - 60 }, privateKey, { algorithm: 'RS256', keyid: 'k1', issuer: 'https://appleid.apple.com', audience: 'com.banorinc.elsewise' });
  await assert.rejects(verifyIdentity('apple', { identityToken: expired }), IdentityError);
  const { privateKey: stranger } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const forged = jwt.sign({ sub: 'x' }, stranger, { algorithm: 'RS256', keyid: 'k1', issuer: 'https://appleid.apple.com', audience: 'com.banorinc.elsewise' });
  await assert.rejects(verifyIdentity('apple', { identityToken: forged }), IdentityError);
  const wrongIssuer = token({ sub: 'x' }, { issuer: 'https://accounts.google.com', audience: 'com.banorinc.elsewise' });
  await assert.rejects(verifyIdentity('apple', { identityToken: wrongIssuer }), IdentityError);
});

test('Google: iOS and Android (web client) tokens are accepted, others refused', async () => {
  const { verifyIdentity, IdentityError } = await load();
  for (const aud of ['ios-client.apps.googleusercontent.com', 'web-client.apps.googleusercontent.com']) {
    const id = await verifyIdentity('google', { idToken: token({ sub: 'g-9', email: 'k@gmail.com' }, { issuer: 'https://accounts.google.com', audience: aud }) });
    assert.deepEqual([id.subject, id.email], ['g-9', 'k@gmail.com']);
  }
  const other = token({ sub: 'g' }, { issuer: 'https://accounts.google.com', audience: 'not-ours' });
  await assert.rejects(verifyIdentity('google', { idToken: other }), IdentityError);
});

function gcSign(fields: { teamPlayerId: string; bundleId: string; timestamp: bigint; salt: Buffer }) {
  const ts = Buffer.alloc(8);
  ts.writeBigUInt64BE(fields.timestamp);
  return createSign('RSA-SHA256')
    .update(Buffer.concat([Buffer.from(fields.teamPlayerId), Buffer.from(fields.bundleId), ts, fields.salt]))
    .sign(privateKey)
    .toString('base64');
}

test('Game Center: a genuine signature is accepted; tampering, other apps and non-Apple addresses are refused', async () => {
  const { verifyIdentity, IdentityError } = await load();
  const salt = randomBytes(16);
  const timestamp = BigInt(Date.now());
  const base = {
    publicKeyUrl: 'https://static.gc.apple.com/public-key/gc-prod-10.cer',
    salt: salt.toString('base64'),
    timestamp: timestamp.toString(),
    teamPlayerId: 'T:_abc123',
    bundleId: 'com.banorinc.elsewise',
  };
  const signature = gcSign({ teamPlayerId: base.teamPlayerId, bundleId: base.bundleId, timestamp, salt });
  const id = await verifyIdentity('gamecenter', { ...base, signature });
  assert.deepEqual([id.provider, id.subject], ['gamecenter', 'T:_abc123']);

  // Someone else's player id with this signature.
  await assert.rejects(verifyIdentity('gamecenter', { ...base, teamPlayerId: 'T:_someoneelse', signature }), IdentityError);
  // Another app.
  await assert.rejects(verifyIdentity('gamecenter', { ...base, bundleId: 'com.other.app', signature }), IdentityError);
  // A certificate from a non-Apple address.
  await assert.rejects(verifyIdentity('gamecenter', { ...base, publicKeyUrl: 'https://evil.example.com/k.cer', signature }), IdentityError);
  await assert.rejects(verifyIdentity('gamecenter', { ...base, publicKeyUrl: 'https://apple.com.evil.example/k.cer', signature }), IdentityError);
  // An old signature.
  const old = BigInt(Date.now() - 3 * 60 * 60 * 1000);
  const oldSig = gcSign({ teamPlayerId: base.teamPlayerId, bundleId: base.bundleId, timestamp: old, salt });
  await assert.rejects(verifyIdentity('gamecenter', { ...base, timestamp: old.toString(), signature: oldSig }), IdentityError);
});

test('the fake "dev" sign-in is off unless switched on', async () => {
  const { verifyIdentity, IdentityError } = await load();
  await assert.rejects(verifyIdentity('dev', { subject: 'x' }), IdentityError);
  await assert.rejects(verifyIdentity('facebook', {}), IdentityError);
  assert.ok(!fetched.some((u) => u.includes('evil')), 'never fetched a key from a non-Apple address');
});
