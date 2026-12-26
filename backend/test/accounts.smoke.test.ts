// backend/test/accounts.smoke.test.ts
//
// Guest accounts, linking, a new phone, cloud saves and deleting, against a
// running server in development mode with AUTH_DEV_SIGNIN=true and
// IAP_DEV_PURCHASES=true:
//   BASE_URL=http://localhost:3000/api npx tsx --test test/accounts.smoke.test.ts

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000/api';

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

const device = () => `dev-${randomUUID()}`;
const guest = async (deviceId: string) => (await call('POST', '/auth/device', { deviceId })).body.data.token as string;
const account = async (token: string) => (await call('GET', '/auth/account', undefined, token)).body.data.account;
const dev = (subject: string) => ({ provider: 'dev', credential: { subject } });

test('a guest gets a Player ID and nothing linked', async () => {
  const t = await guest(device());
  const a = await account(t);
  assert.match(a.playerId, /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
  assert.deepEqual(a.linked, []);
  assert.equal(a.gems, 100);
  assert.equal((await account(t)).playerId, a.playerId, 'the Player ID never changes');
});

test('linking, then a new phone loads the same player with gems and cloud save', async () => {
  const alice = `alice-${randomUUID()}`;
  const phoneA = device();
  const tA = await guest(phoneA);
  const before = await account(tA);

  // Some progress and gems on the first phone.
  await call('POST', '/purchases/gems', { platform: 'dev', productId: 'com.banorinc.elsewise.gems.medium', proof: `dev-${randomUUID()}` }, tA);
  const save = { version: 1, stories: { 'owambe-season': { scene: 'ow3_market', stats: { reputation: 4 } } } };
  assert.equal((await call('PUT', '/auth/save', { data: save, deviceId: phoneA }, tA)).status, 200);

  const linked = await call('POST', '/auth/link', dev(alice), tA);
  assert.equal(linked.body.data.status, 'linked');
  assert.deepEqual(linked.body.data.account.linked, ['dev']);
  assert.equal((await call('POST', '/auth/link', dev(alice), tA)).body.data.status, 'already_linked');

  // A new phone starts as its own guest...
  const phoneB = device();
  const tB = await guest(phoneB);
  assert.notEqual((await account(tB)).playerId, before.playerId);
  // ...linking the same account there is refused and shows whose it is...
  const clash = await call('POST', '/auth/link', dev(alice), tB);
  assert.equal(clash.status, 409);
  assert.equal(clash.body.error.code, 'identity_in_use');
  assert.equal(clash.body.data.other.playerId, before.playerId);
  assert.equal(clash.body.data.other.gems, before.gems + 140);
  // ...and signing in loads it.
  const signed = await call('POST', '/auth/signin', { ...dev(alice), deviceId: phoneB });
  assert.equal(signed.status, 200);
  assert.equal(signed.body.data.account.playerId, before.playerId);
  const tB2 = signed.body.data.token;
  assert.deepEqual((await call('GET', '/auth/save', undefined, tB2)).body.data.save.data, save);
  // From now on phone B is that player even with just its install id.
  assert.equal((await account(await guest(phoneB))).playerId, before.playerId);
  // Both phones share one balance.
  assert.equal((await account(tA)).gems, (await account(tB2)).gems);
});

test('signing in with an account nobody uses yet says so', async () => {
  const r = await call('POST', '/auth/signin', { ...dev(`nobody-${randomUUID()}`), deviceId: device() });
  assert.equal(r.status, 404);
  assert.equal(r.body.error.code, 'no_account');
});

test('deleting an account removes it everywhere', async () => {
  const bob = `bob-${randomUUID()}`;
  const phone = device();
  const t = await guest(phone);
  const id = (await account(t)).playerId;
  await call('POST', '/auth/link', dev(bob), t);
  await call('PUT', '/auth/save', { data: { x: 1 } }, t);

  assert.equal((await call('DELETE', '/auth/account', {}, t)).status, 400, 'needs confirming');
  assert.equal((await call('DELETE', '/auth/account', { confirm: 'DELETE' }, t)).status, 200);

  assert.equal((await call('GET', '/auth/account', undefined, t)).status, 401, 'old token refused');
  assert.equal((await call('POST', '/auth/signin', { ...dev(bob), deviceId: phone })).status, 404, 'Apple/Google no longer find it');
  const fresh = await account(await guest(phone));
  assert.notEqual(fresh.playerId, id, 'the phone starts over as a new guest');
  assert.equal(fresh.gems, 100);
  // The freed sign-in can be linked again by someone.
  assert.equal((await call('POST', '/auth/link', dev(bob), await guest(device()))).body.data.status, 'linked');
});

test('bad requests are refused', async () => {
  const t = await guest(device());
  assert.equal((await call('POST', '/auth/link', { provider: 'facebook', credential: {} }, t)).status, 400);
  assert.equal((await call('POST', '/auth/link', { provider: 'apple', credential: { identityToken: 'nonsense' } }, t)).status, 401);
  assert.equal((await call('POST', '/auth/link', dev('x'))).status, 401, 'linking needs a signed-in guest');
  const big = { blob: 'x'.repeat(2 * 1024 * 1024 + 10) };
  assert.equal((await call('PUT', '/auth/save', { data: big }, t)).status, 413);
});
