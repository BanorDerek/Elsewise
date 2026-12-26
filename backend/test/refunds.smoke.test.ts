// Refunds end to end: an Apple purchase adds gems; Apple's REFUND notice takes
// them back once. Run the server with APPLE_ROOT_CERTS_DIR=/tmp/fake-apple-e2e
// and APPLE_ONLINE_CHECKS=false (development), then:
//   BASE_URL=http://localhost:3000/api npx tsx --test test/refunds.smoke.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { makeFakeApple } from './helpers/fakeApple';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000/api';
const apple = makeFakeApple(process.env.FAKE_APPLE_DIR ?? '/tmp/fake-apple-e2e');
const P = 'com.banorinc.elsewise.gems.medium';

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

async function player() {
  const token = (await call('POST', '/auth/device', { deviceId: `dev-${randomUUID()}` })).body.data.token as string;
  const gems = async () => (await call('GET', '/auth/account', undefined, token)).body.data.account.gems as number;
  return { token, gems };
}

const txId = () => String(Math.floor(Math.random() * 1e12));

test('an Apple purchase adds gems; its refund takes them back, once', async () => {
  const p = await player();
  const start = await p.gems();
  const id = txId();
  const signed = apple.transaction({ transactionId: id, productId: P, environment: 'Sandbox' });
  const buy = await call('POST', '/purchases/gems', { platform: 'ios', productId: P, proof: signed }, p.token);
  assert.equal(buy.status, 200, JSON.stringify(buy.body));
  assert.equal(await p.gems(), start + 140);

  const notice = apple.notification({ type: 'REFUND', signedTransactionInfo: apple.transaction({ transactionId: id, productId: P }) });
  assert.equal((await call('POST', '/purchases/apple/notifications', { signedPayload: notice })).status, 200);
  assert.equal(await p.gems(), start);
  // Apple retries notifications: nothing more is taken.
  assert.equal((await call('POST', '/purchases/apple/notifications', { signedPayload: notice })).status, 200);
  assert.equal(await p.gems(), start);
  // The refunded purchase can't be replayed for gems either.
  await call('POST', '/purchases/gems', { platform: 'ios', productId: P, proof: signed }, p.token);
  assert.equal(await p.gems(), start);
});

test('other notices are ignored and forged ones refused', async () => {
  const p = await player();
  const id = txId();
  await call('POST', '/purchases/gems', { platform: 'ios', productId: P, proof: apple.transaction({ transactionId: id, productId: P }) }, p.token);
  const before = await p.gems();
  const other = apple.notification({ type: 'CONSUMPTION_REQUEST', signedTransactionInfo: apple.transaction({ transactionId: id, productId: P }) });
  assert.equal((await call('POST', '/purchases/apple/notifications', { signedPayload: other })).status, 200);
  assert.equal(await p.gems(), before);
  const forged = apple.notification({ type: 'REFUND', signedTransactionInfo: apple.transaction({ transactionId: id, productId: P }) }).split('.');
  forged[2] = forged[2].split('').reverse().join('');
  assert.equal((await call('POST', '/purchases/apple/notifications', { signedPayload: forged.join('.') })).status, 400);
  assert.equal((await call('POST', '/purchases/apple/notifications', {})).status, 400);
  assert.equal(await p.gems(), before);
});
