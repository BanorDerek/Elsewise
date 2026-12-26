// src/services/paystack.ts
//
// The two Paystack calls the gem shop needs, and the webhook signature check.
// Only the secret key (PAYSTACK_SECRET_KEY, set on the server, never in the
// app or the website) can start or confirm a payment.

import { createHmac, timingSafeEqual } from 'crypto';
import { config } from '../config/environment';

export class PaystackError extends Error {}

function secret(): string {
  const key = config.paystack.secretKey;
  if (!key) throw new PaystackError('Paystack is not set up on the server (PAYSTACK_SECRET_KEY)');
  return key;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${config.paystack.apiUrl}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${secret()}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    });
  } catch (e) {
    throw new PaystackError(`Could not reach Paystack: ${(e as Error).message}`);
  }
  const body = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: T } | null;
  if (!res.ok || !body?.status || !body.data) throw new PaystackError(body?.message || `Paystack answered ${res.status}`);
  return body.data;
}

/** Starts a payment; the buyer is sent to authorization_url to pay. */
export function initializeTransaction(args: {
  email: string;
  amountKobo: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}) {
  return call<{ authorization_url: string; access_code: string; reference: string }>('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email: args.email,
      amount: args.amountKobo,
      currency: args.currency,
      reference: args.reference,
      callback_url: args.callbackUrl,
      metadata: args.metadata,
    }),
  });
}

export interface PaystackTransaction {
  status: string; // 'success' | 'failed' | 'abandoned' | 'ongoing' | 'pending' | 'reversed' ...
  reference: string;
  amount: number;
  currency: string;
  paid_at?: string | null;
}

/** Asks Paystack what really happened to a payment (never trust the browser or the webhook body alone). */
export function verifyTransaction(reference: string) {
  return call<PaystackTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Paystack signs each webhook with HMAC-SHA512 of the raw body, using the secret key. */
export function webhookSignatureValid(rawBody: Buffer | undefined, signature: string | undefined): boolean {
  if (!rawBody || !signature || !config.paystack.secretKey) return false;
  const expected = createHmac('sha512', config.paystack.secretKey).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
