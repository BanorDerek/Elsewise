// Apple purchases and notifications, signed by a stand-in Apple chain:
//   npx tsx --test test/appleSigned.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import os from 'os';
import path from 'path';
import fs from 'fs';
import { makeFakeApple } from './helpers/fakeApple';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fake-apple-'));
const apple = makeFakeApple(dir);
process.env.APPLE_ROOT_CERTS_DIR = dir;
process.env.APPLE_ONLINE_CHECKS = 'false';

const load = () => import('../src/services/storeVerifier');
const P = 'com.banorinc.elsewise.gems.medium';

test('TestFlight/review (Sandbox) and live (Production) purchases are both accepted', async () => {
  const { verifyPurchase } = await load();
  const s = await verifyPurchase('ios', P, apple.transaction({ transactionId: '2000001', productId: P, environment: 'Sandbox' }));
  assert.deepEqual([s.storeTransactionId, s.environment], ['2000001', 'Sandbox']);
  const p = await verifyPurchase('ios', P, apple.transaction({ transactionId: '2000002', productId: P, environment: 'Production' }));
  assert.deepEqual([p.storeTransactionId, p.environment], ['2000002', 'Production']);
});

test('tampered, wrong-app, wrong-product and refunded purchases are refused', async () => {
  const { verifyPurchase, PurchaseVerificationError } = await load();
  const good = apple.transaction({ transactionId: '2000003', productId: P });
  const [h, , sig] = good.split('.');
  const forgedBody = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(good.split('.')[1], 'base64url').toString()), productId: 'com.banorinc.elsewise.gems.mega' })).toString('base64url');
  await assert.rejects(verifyPurchase('ios', 'com.banorinc.elsewise.gems.mega', `${h}.${forgedBody}.${sig}`), PurchaseVerificationError);
  await assert.rejects(verifyPurchase('ios', P, apple.transaction({ transactionId: '4', productId: P, bundleId: 'com.other.app' })), PurchaseVerificationError);
  await assert.rejects(verifyPurchase('ios', 'com.banorinc.elsewise.gems.mega', good), PurchaseVerificationError);
  await assert.rejects(verifyPurchase('ios', P, apple.transaction({ transactionId: '5', productId: P, revoked: true })), PurchaseVerificationError);
});

test('Sandbox can be switched off (not recommended: Apple reviewers use it)', async () => {
  const { verifyPurchase, PurchaseVerificationError } = await load();
  const { config } = await import('../src/config/environment');
  config.iap.apple.acceptSandbox = false;
  try {
    await assert.rejects(verifyPurchase('ios', P, apple.transaction({ transactionId: '6', productId: P, environment: 'Sandbox' })), PurchaseVerificationError);
  } finally {
    config.iap.apple.acceptSandbox = true;
  }
});

test('refund notifications are decoded and checked like purchases', async () => {
  const { decodeAppleNotification, decodeAppleTransaction, PurchaseVerificationError } = await load();
  const tx = apple.transaction({ transactionId: '2000007', productId: P });
  const n = await decodeAppleNotification(apple.notification({ type: 'REFUND', signedTransactionInfo: tx }));
  assert.equal(n.notificationType, 'REFUND');
  assert.equal((await decodeAppleTransaction(n.data!.signedTransactionInfo!)).transactionId, '2000007');
  const forged = apple.notification({ type: 'REFUND' }).split('.');
  forged[1] = Buffer.from(JSON.stringify({ notificationType: 'REFUND', data: { environment: 'Sandbox', bundleId: 'com.banorinc.elsewise' } })).toString('base64url');
  await assert.rejects(decodeAppleNotification(forged.join('.')), PurchaseVerificationError);
});
