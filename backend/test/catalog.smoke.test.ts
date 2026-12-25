// backend/test/catalog.smoke.test.ts
//
// The story catalog against a running server (development mode, with
// IAP_DEV_PURCHASES=true). By default every story is free, so the paid-story
// tests need owambe-season-2 made paid at 150 gems first (as the dashboard
// would), e.g. in psql:
//   UPDATE stories SET store_group = 'paid', gem_price = 150 WHERE id = 'owambe-season-2';
// The store-purchase test also needs a store product id on it. Tests whose
// setup is missing are skipped, not failed:
//   BASE_URL=http://localhost:3000/api npx tsx --test test/catalog.smoke.test.ts

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000/api';
const PAID = 'owambe-season-2';

async function call(path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

async function paidSetUp(): Promise<boolean> {
  const s = (await call('/catalog')).body.data.stories.find((x: any) => x.id === PAID);
  return s?.group === 'paid' && s.gemPrice === 150;
}

async function newPlayer() {
  const r = await call('/auth/device', { deviceId: `dev-${randomUUID()}` });
  return { token: r.body.data.token as string, gems: r.body.data.user.gems as number };
}

test('the catalog lists published stories with their group and version', async () => {
  const r = await call('/catalog');
  assert.equal(r.status, 200);
  const byId = Object.fromEntries(r.body.data.stories.map((s: any) => [s.id, s]));
  assert.equal(byId['owambe-season'].group, 'builtin');
  assert.equal(byId[PAID].owned, byId[PAID].group !== 'paid');
  for (const st of r.body.data.stories) assert.ok(st.version >= 1);
});

test('free stories download without an account', async (t) => {
  const one = (await call('/catalog')).body.data.stories.find((x: any) => x.group === 'free');
  if (!one) return t.skip('no free story is published');
  const free = await call(`/catalog/${one.id}/content`);
  assert.equal(free.status, 200);
  assert.equal(free.body.data.story.id, one.id);
});

test('paid stories need unlocking', async (t) => {
  if (!(await paidSetUp())) return t.skip('owambe-season-2 is not paid at 150 gems');
  assert.equal((await call(`/catalog/${PAID}/content`)).status, 401);
  const { token } = await newPlayer();
  assert.equal((await call(`/catalog/${PAID}/content`, undefined, token)).status, 403);
  assert.equal((await call(`/stories/${PAID}/full`, undefined, token)).status, 403);
});

test('unlocking with gems charges once and opens the download', async (t) => {
  if (!(await paidSetUp())) return t.skip('owambe-season-2 is not paid at 150 gems');
  const { token, gems } = await newPlayer();
  const short = await call(`/catalog/${PAID}/unlock`, {}, token);
  assert.equal(short.status, 400);
  assert.equal(short.body.error.code, 'insufficient_gems');
  const bought = await call('/purchases/gems', { platform: 'dev', productId: 'com.banorinc.elsewise.gems.medium', proof: `dev-${randomUUID()}` }, token);
  const rich = bought.body.data.newBalance;
  assert.equal(rich, gems + 140);
  const a = await call(`/catalog/${PAID}/unlock`, {}, token);
  const b = await call(`/catalog/${PAID}/unlock`, {}, token);
  assert.equal(a.body.data.newBalance, rich - 150);
  assert.equal(b.body.data.gemsSpent, 0);
  assert.equal(b.body.data.newBalance, rich - 150);
  const content = await call(`/catalog/${PAID}/content`, undefined, token);
  assert.equal(content.status, 200);
  const listed = await call('/catalog', undefined, token);
  assert.equal(listed.body.data.stories.find((s: any) => s.id === PAID).owned, true);
});

test('a store purchase unlocks the story, and replaying it is harmless', async (t) => {
  const { token, gems } = await newPlayer();
  const sold = (await call('/catalog', undefined, token)).body.data.stories.find((s: any) => s.productId);
  if (!sold || sold.group !== 'paid') return t.skip('no paid story is sold for real money');
  const PAID = sold.id as string;
  const PRODUCT = sold.productId as string;
  const proof = `dev-${randomUUID()}`;
  const a = await call('/catalog/purchase', { platform: 'dev', productId: PRODUCT, proof }, token);
  const b = await call('/catalog/purchase', { platform: 'dev', productId: PRODUCT, proof }, token);
  assert.equal(a.body.data.storyId, PAID);
  assert.equal(a.body.data.duplicate, false);
  assert.equal(b.body.data.duplicate, true);
  assert.equal((await call(`/catalog/${PAID}/content`, undefined, token)).status, 200);
  assert.equal((await call('/gems/balance', undefined, token)).body.data.balance, gems);
  const bogus = await call('/catalog/purchase', { platform: 'dev', productId: 'com.example.nothing', proof }, token);
  assert.equal(bogus.status, 404);
});

test('a hidden story is gone from every list and cannot be downloaded', async (t) => {
  const hidden = process.env.HIDDEN_STORY;
  if (!hidden) return t.skip('set HIDDEN_STORY to a story you hid');
  const { token } = await newPlayer();
  const lists = [await call('/catalog'), await call('/stories'), await call('/stories/metadata'), await call('/stories/accessible', undefined, token)];
  for (const l of lists) assert.ok(!JSON.stringify(l.body).includes(`"${hidden}"`), 'listed somewhere');
  for (const p of [`/catalog/${hidden}/content`, `/stories/${hidden}`, `/stories/${hidden}/full`]) {
    assert.equal((await call(p, undefined, token)).status, 404, p);
  }
});
