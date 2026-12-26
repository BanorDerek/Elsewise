// backend/test/shop.smoke.test.ts
//
// The gem shop end to end, with a pretend Paystack on port 3399. Run the
// server with PAYSTACK_API_URL=http://localhost:3399 and
// PAYSTACK_SECRET_KEY=sk_test_fake, then:
//   BASE_URL=http://localhost:3000/api npx tsx --test test/shop.smoke.test.ts

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHmac, randomUUID } from 'node:crypto';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000/api';
const SECRET = process.env.PAYSTACK_SECRET_KEY ?? 'sk_test_fake';

// ── pretend Paystack ─────────────────────────────────────────────────────────
type Tx = { reference: string; amount: number; currency: string; status: string; email: string };
const txs = new Map<string, Tx>();
let paystack: http.Server;

before(async () => {
  paystack = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const send = (status: number, b: unknown) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(b));
      };
      if (req.headers.authorization !== `Bearer ${SECRET}`) return send(401, { status: false, message: 'Invalid key' });
      if (req.method === 'POST' && req.url === '/transaction/initialize') {
        const b = JSON.parse(body);
        txs.set(b.reference, { reference: b.reference, amount: b.amount, currency: b.currency, status: 'abandoned', email: b.email });
        return send(200, { status: true, message: 'ok', data: { authorization_url: `https://checkout.paystack.com/${b.reference}`, access_code: 'x', reference: b.reference } });
      }
      const m = req.url?.match(/^\/transaction\/verify\/(.+)$/);
      if (req.method === 'GET' && m) {
        const tx = txs.get(decodeURIComponent(m[1]));
        if (!tx) return send(404, { status: false, message: 'Transaction reference not found' });
        return send(200, { status: true, message: 'ok', data: tx });
      }
      send(404, { status: false, message: 'not found' });
    });
  });
  await new Promise<void>((r) => paystack.listen(3399, r));
});
after(() => paystack.close());

/** The buyer pays on Paystack's page (optionally a different amount). */
const pay = (reference: string, amount?: number) => {
  const tx = txs.get(reference)!;
  tx.status = 'success';
  if (amount !== undefined) tx.amount = amount;
};

// ── helpers ──────────────────────────────────────────────────────────────────
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const raw = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: raw });
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

async function newPlayer() {
  const token = (await call('POST', '/auth/device', { deviceId: `dev-${randomUUID()}` })).body.data.token as string;
  const acc = (await call('GET', '/auth/account', undefined, { Authorization: `Bearer ${token}` })).body.data.account;
  const gems = async () => (await call('GET', '/auth/account', undefined, { Authorization: `Bearer ${token}` })).body.data.account.gems as number;
  return { playerId: acc.playerId as string, gems };
}

function webhook(reference: string, secret = SECRET) {
  const raw = JSON.stringify({ event: 'charge.success', data: { reference, status: 'success' } });
  const sig = createHmac('sha512', secret).update(raw).digest('hex');
  return call('POST', '/shop/paystack/webhook', raw, { 'x-paystack-signature': sig });
}

// ── tests ────────────────────────────────────────────────────────────────────
test('the shop lists its packs in Naira', async () => {
  const r = await call('GET', '/shop/packs');
  assert.equal(r.body.data.currency, 'NGN');
  const medium = r.body.data.packs.find((p: any) => p.id === 'medium');
  assert.deepEqual([medium.gems, medium.bonus], [120, 20]);
});

test('a Player ID is looked up however it is typed, showing nothing private', async () => {
  const p = await newPlayer();
  for (const typed of [p.playerId, p.playerId.toLowerCase(), p.playerId.replace('-', ' '), p.playerId.replace('-', '')]) {
    const r = await call('GET', `/shop/player/${encodeURIComponent(typed)}`);
    assert.equal(r.status, 200, typed);
    assert.equal(r.body.data.player.playerId, p.playerId);
    assert.deepEqual(Object.keys(r.body.data.player).sort(), ['linked', 'playerId', 'readerSince']);
  }
  assert.equal((await call('GET', '/shop/player/ZZZZ-ZZZZ')).status, 404);
  assert.equal((await call('GET', '/shop/player/nonsense')).status, 404);
});

test('paying adds the gems once, however many times Paystack says so', async () => {
  const p = await newPlayer();
  const start = await p.gems();
  const r = await call('POST', '/shop/checkout', { playerId: p.playerId, packId: 'medium', email: 'buyer@example.com' });
  assert.equal(r.status, 200);
  const { reference, authorizationUrl } = r.body.data;
  assert.match(authorizationUrl, /^https:\/\/checkout\.paystack\.com\//);
  assert.equal(txs.get(reference)!.amount, 500000, '₦5,000 in kobo');

  // Before paying: still pending, no gems.
  assert.equal((await call('GET', `/shop/orders/${reference}`)).body.data.order.status, 'pending');
  assert.equal(await p.gems(), start);

  pay(reference);
  assert.equal((await webhook(reference)).status, 200);
  assert.equal(await p.gems(), start + 140);
  // Paystack retries, and the buyer's page checks too: no extra gems.
  await webhook(reference);
  const o = await call('GET', `/shop/orders/${reference}`);
  assert.deepEqual([o.body.data.order.status, o.body.data.order.gems, o.body.data.order.playerId], ['paid', 140, p.playerId]);
  assert.equal(await p.gems(), start + 140);
});

test('if the webhook never comes, the buyer returning to the page still gets the gems', async () => {
  const p = await newPlayer();
  const start = await p.gems();
  const { reference } = (await call('POST', '/shop/checkout', { playerId: p.playerId, packId: 'small', email: 'b@example.com' })).body.data;
  pay(reference);
  assert.equal((await call('GET', `/shop/orders/${reference}`)).body.data.order.status, 'paid');
  assert.equal(await p.gems(), start + 50);
});

test('forged webhooks and short payments add nothing', async () => {
  const p = await newPlayer();
  const start = await p.gems();
  const a = (await call('POST', '/shop/checkout', { playerId: p.playerId, packId: 'large', email: 'b@example.com' })).body.data.reference;
  // Not paid, and signed with the wrong key.
  assert.equal((await webhook(a, 'sk_test_wrong')).status, 401);
  assert.equal((await webhook(a)).status, 200);
  assert.equal(await p.gems(), start, 'unpaid: nothing');
  // Paid ₦100 for a ₦10,000 pack.
  pay(a, 10000);
  await webhook(a);
  assert.equal((await call('GET', `/shop/orders/${a}`)).body.data.order.status, 'failed');
  assert.equal(await p.gems(), start);
});

test('bad orders are refused before any payment starts', async () => {
  const p = await newPlayer();
  assert.equal((await call('POST', '/shop/checkout', { playerId: 'ZZZZ-ZZZZ', packId: 'small', email: 'b@example.com' })).status, 404);
  assert.equal((await call('POST', '/shop/checkout', { playerId: p.playerId, packId: 'free-gems', email: 'b@example.com' })).status, 400);
  assert.equal((await call('POST', '/shop/checkout', { playerId: p.playerId, packId: 'small', email: 'not-an-email' })).status, 400);
  assert.equal((await call('GET', '/shop/orders/EW-not-a-reference')).status, 400);
});
