/**
 * @jest-environment node
 */
/// <reference types="node" />
// Checks the server's AdMob reward verification with a real ECDSA key pair:
// a genuine callback passes; a tampered one, an unknown key or a missing
// signature are refused.
import crypto from 'crypto';
import { setVerifierKeysForTests, verifySsv } from '../backend/src/services/admobSsv';

const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pem = publicKey.export({ type: 'spki', format: 'pem' }).toString();

function signed(query: string, keyId = '3335741209') {
  const sig = crypto.sign('sha256', Buffer.from(query), { key: privateKey, dsaEncoding: 'der' }).toString('base64url');
  return `${query}&signature=${sig}&key_id=${keyId}`;
}

const base =
  'ad_network=5450213213286189855&ad_unit=1234567890&custom_data=abc&reward_amount=1&reward_item=gems' +
  '&timestamp=1766200000000&transaction_id=123456789abcdef&user_id=1a2b3c4d-0000-4000-8000-000000000001';

beforeAll(() => setVerifierKeysForTests(new Map([['3335741209', pem]])));
afterAll(() => setVerifierKeysForTests(null));

test('accepts a genuine callback and reads its fields', async () => {
  const r = await verifySsv(signed(base));
  expect(r.ok).toBe(true);
  if (r.ok) {
    expect(r.reward.userId).toBe('1a2b3c4d-0000-4000-8000-000000000001');
    expect(r.reward.transactionId).toBe('123456789abcdef');
    expect(r.reward.adUnit).toBe('1234567890');
  }
});

test('refuses a callback whose details were changed after signing', async () => {
  const tampered = signed(base).replace('user_id=1a2b3c4d-0000-4000-8000-000000000001', 'user_id=1a2b3c4d-0000-4000-8000-000000000002');
  expect(await verifySsv(tampered)).toEqual({ ok: false, reason: 'bad_signature' });
});

test('refuses a missing signature', async () => {
  expect(await verifySsv(base)).toEqual({ ok: false, reason: 'missing_signature' });
});

test('refuses an unknown key', async () => {
  const realFetch = global.fetch;
  global.fetch = (async () => ({ ok: true, json: async () => ({ keys: [] }) })) as unknown as typeof fetch;
  try {
    expect(await verifySsv(signed(base, '999'))).toEqual({ ok: false, reason: 'unknown_key' });
  } finally {
    global.fetch = realFetch;
    setVerifierKeysForTests(new Map([['3335741209', pem]]));
  }
});
