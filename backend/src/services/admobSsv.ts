// src/services/admobSsv.ts
//
// Verifies AdMob rewarded-ad server-side verification (SSV) callbacks.
// When a player finishes a rewarded ad, Google calls our callback URL with
// the details in the query string, signed with one of Google's ECDSA keys.
// We check that signature before giving any gems, so a hacked app can't
// claim rewards for ads it never showed.
//
// https://developers.google.com/admob/ios/ssv

import crypto from 'crypto';

const KEYS_URL = 'https://www.gstatic.com/admob/reward/verifier-keys.json';
const KEYS_TTL_MS = 24 * 60 * 60 * 1000;

type VerifierKeys = Map<string, string>; // keyId → PEM
let cached: { keys: VerifierKeys; at: number } | null = null;

/** Google's public verifier keys, cached for a day (refetched on an unknown key id). */
export async function getVerifierKeys(force = false): Promise<VerifierKeys> {
  if (!force && cached && Date.now() - cached.at < KEYS_TTL_MS) return cached.keys;
  const res = await fetch(KEYS_URL);
  if (!res.ok) throw new Error(`AdMob verifier keys: HTTP ${res.status}`);
  const body = (await res.json()) as { keys: { keyId: number | string; pem: string }[] };
  const keys: VerifierKeys = new Map(body.keys.map((k) => [String(k.keyId), k.pem]));
  cached = { keys, at: Date.now() };
  return keys;
}

/** For tests. */
export function setVerifierKeysForTests(keys: VerifierKeys | null) {
  cached = keys ? { keys, at: Date.now() } : null;
}

export interface SsvReward {
  adUnit: string;
  userId: string;
  customData: string;
  transactionId: string;
  rewardAmount: number;
  rewardItem: string;
  timestamp: number;
}

export type SsvResult = { ok: true; reward: SsvReward } | { ok: false; reason: string };

/**
 * Check a callback's signature. `rawQuery` is everything after "?" in the
 * URL, exactly as Google sent it (the signature covers the raw bytes).
 */
export async function verifySsv(rawQuery: string): Promise<SsvResult> {
  // The signed message is the query string up to (not including) "&signature=".
  const sigAt = rawQuery.indexOf('&signature=');
  if (sigAt < 0) return { ok: false, reason: 'missing_signature' };
  const message = rawQuery.slice(0, sigAt);
  const params = new URLSearchParams(rawQuery);
  const signature = params.get('signature');
  const keyId = params.get('key_id');
  if (!signature || !keyId) return { ok: false, reason: 'missing_signature' };

  let keys = await getVerifierKeys();
  if (!keys.has(keyId)) keys = await getVerifierKeys(true); // Google rotates keys
  const pem = keys.get(keyId);
  if (!pem) return { ok: false, reason: 'unknown_key' };

  const valid = crypto.verify(
    'sha256',
    Buffer.from(message, 'utf8'),
    { key: pem, dsaEncoding: 'der' },
    Buffer.from(signature, 'base64url'),
  );
  if (!valid) return { ok: false, reason: 'bad_signature' };

  const transactionId = params.get('transaction_id') ?? '';
  const userId = params.get('user_id') ?? '';
  if (!transactionId || !userId) return { ok: false, reason: 'missing_fields' };
  return {
    ok: true,
    reward: {
      adUnit: params.get('ad_unit') ?? '',
      userId,
      customData: params.get('custom_data') ?? '',
      transactionId,
      rewardAmount: Number(params.get('reward_amount') ?? 0),
      rewardItem: params.get('reward_item') ?? '',
      timestamp: Number(params.get('timestamp') ?? 0),
    },
  };
}
