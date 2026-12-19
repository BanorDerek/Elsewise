// backend/test/economy.smoke.test.ts
//
// End-to-end checks of the gem economy against a running server with a real
// Postgres and Redis. Start the server with IAP_DEV_PURCHASES=true, then:
//   BASE_URL=http://localhost:3000/api npm run test:smoke

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000/api';
const json = { 'Content-Type': 'application/json' };

async function call(path: string, body?: unknown, token?: string, method = body ? 'POST' : 'GET') {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { ...json, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

async function newPlayer() {
  const r = await call('/auth/device', { deviceId: `dev-${randomUUID()}` });
  assert.equal(r.status, 200);
  return { token: r.body.data.token as string, gems: r.body.data.user.gems as number };
}

const bigPitch = { storyId: 'owambe-season', sceneId: 'ow_mansion', choiceId: 'big_pitch' }; // 15 gems

test('there is no route that lets the app add gems', async () => {
  const { token } = await newPlayer();
  const r = await call('/gems/earn', { amount: 99999, reason: 'x' }, token);
  assert.equal(r.status, 404);
});

test('the server prices premium choices and a retry is never charged twice', async () => {
  const { token, gems } = await newPlayer();
  const key = randomUUID();
  const a = await call('/gems/spend', { idempotencyKey: key, ...bigPitch }, token);
  const b = await call('/gems/spend', { idempotencyKey: key, ...bigPitch }, token);
  assert.equal(a.body.data.newBalance, gems - 15);
  assert.equal(b.body.data.newBalance, gems - 15);
  const free = await call('/gems/spend', { idempotencyKey: randomUUID(), storyId: 'owambe-season', sceneId: 'ow_mansion', choiceId: 'be_honest' }, token);
  assert.equal(free.status, 404);
  const sneaky = await call('/gems/spend', { idempotencyKey: randomUUID(), ...bigPitch, amount: 1 }, token);
  assert.equal(sneaky.status, 400);
});

test('a balance never goes below zero', async () => {
  const { token } = await newPlayer();
  let last: any;
  for (let i = 0; i < 8; i++) last = await call('/gems/spend', { idempotencyKey: randomUUID(), storyId: 'owambe-season', sceneId: 'ow_crisis', choiceId: 'legend_band' }, token);
  assert.equal(last.status, 400);
  const bal = await call('/gems/balance', undefined, token);
  assert.ok(bal.body.data.balance >= 0);
});

test('chapter rewards pay once per ending and only for real endings', async () => {
  const { token, gems } = await newPlayer();
  const first = await call('/gems/chapter-reward', { storyId: 'neon-lagoon', endingId: 'open-signal' }, token);
  const again = await call('/gems/chapter-reward', { storyId: 'neon-lagoon', endingId: 'open-signal' }, token);
  const fake = await call('/gems/chapter-reward', { storyId: 'neon-lagoon', endingId: 'i-win' }, token);
  assert.equal(first.body.data.newBalance, gems + 10);
  assert.equal(again.body.data.reward, 0);
  assert.equal(fake.status, 404);
});

test('a store purchase is credited exactly once (dev store)', async () => {
  const { token, gems } = await newPlayer();
  const proof = `dev-${randomUUID()}`;
  const body = { platform: 'dev', productId: 'com.banorinc.storyloom.gems.medium', proof };
  const a = await call('/purchases/gems', body, token);
  const b = await call('/purchases/gems', body, token);
  assert.equal(a.body.data.newBalance, gems + 140);
  assert.equal(b.body.data.duplicate, true);
  assert.equal(b.body.data.newBalance, gems + 140);
});
