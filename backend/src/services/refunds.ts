// src/services/refunds.ts
//
// Takes gems (or a story) back when Apple or Google refunds a purchase.
//   Apple: App Store Server Notifications v2, sent to
//          POST /api/purchases/apple/notifications (set the URL in App Store Connect).
//   Google: the server asks Google Play for refunded ("voided") purchases
//          every few hours.

import { pool } from '../config/database';
import { config } from '../config/environment';
import { Ledger } from './ledger';
import { decodeAppleNotification, decodeAppleTransaction, getGoogleClient } from './storeVerifier';

const APPLE_REFUND_TYPES = new Set(['REFUND', 'REVOKE']);

/** Handles one App Store notification. Returns what was done, for the log. */
export async function handleAppleNotification(signedPayload: string): Promise<string> {
  const n = await decodeAppleNotification(signedPayload);
  const type = String(n.notificationType ?? '');
  if (!APPLE_REFUND_TYPES.has(type)) return `ignored ${type}`;
  const signedTx = n.data?.signedTransactionInfo;
  if (!signedTx) return `${type} without a transaction`;
  const tx = await decodeAppleTransaction(signedTx);
  if (tx.bundleId !== config.iap.apple.bundleId || !tx.transactionId) return `${type} for another app`;
  const r = await Ledger.refundStorePurchase({ platform: 'ios', storeTransactionId: tx.transactionId });
  if (!r.found) return `${type} for unknown transaction ${tx.transactionId}`;
  if (r.alreadyRefunded) return `${type} already handled`;
  return `${type}: took ${r.gemsTaken} gems${r.storyLocked ? `, locked ${r.storyLocked}` : ''}`;
}

// ── Google Play ──────────────────────────────────────────────────────────────

const GOOGLE_JOB = 'google_voided_purchases';
const GOOGLE_EVERY_MS = 6 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/** Asks Google Play which purchases were refunded since the last check. */
export async function checkGoogleRefunds(): Promise<{ checked: number; refunded: number }> {
  const last = await pool.query('SELECT value FROM job_state WHERE name = $1', [GOOGLE_JOB]);
  const since = Math.max(Number(last.rows[0]?.value ?? 0), Date.now() - THIRTY_DAYS_MS);
  const startedAt = Date.now();
  const client = getGoogleClient();
  let checked = 0;
  let refunded = 0;
  let pageToken: string | undefined;
  do {
    const res = await client.purchases.voidedpurchases.list({
      packageName: config.iap.google.packageName,
      startTime: String(since),
      maxResults: 1000,
      token: pageToken,
    });
    for (const v of res.data.voidedPurchases ?? []) {
      checked += 1;
      const r = await Ledger.refundStorePurchase({
        platform: 'android',
        storeTransactionId: v.orderId ?? undefined,
        purchaseToken: v.purchaseToken ?? undefined,
      });
      if (r.found && !r.alreadyRefunded) refunded += 1;
    }
    pageToken = res.data.tokenPagination?.nextPageToken ?? undefined;
  } while (pageToken);
  await pool.query(
    `INSERT INTO job_state (name, value, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [GOOGLE_JOB, String(startedAt)],
  );
  return { checked, refunded };
}

/** Starts the Google Play refund check (only when a service account is set up). */
export function startGoogleRefundChecks() {
  if (!config.iap.google.serviceAccountFile) return;
  const run = async () => {
    try {
      const r = await checkGoogleRefunds();
      if (r.refunded) console.log(`💸 Google Play refunds: ${r.refunded} of ${r.checked} voided purchases taken back`);
    } catch (e) {
      console.warn('[refunds] Google Play check failed:', (e as Error).message);
    }
  };
  setTimeout(run, 60_000);
  setInterval(run, GOOGLE_EVERY_MS).unref();
}
