// src/services/storeVerifier.ts
//
// Confirms a gem purchase really happened before any gems are credited.
//
// iOS: the app sends StoreKit 2's signed transaction (a JWS). We verify
// Apple's signature chain against Apple's root certificates and check the
// bundle id, product and refund status.
//
// Android: the app sends the purchase token. We ask the Google Play
// Developer API for that purchase and check it is purchased and not consumed.
//
// Setup is described in backend/README.md ("In-app purchases").

import fs from 'fs';
import path from 'path';
import { Environment, SignedDataVerifier } from '@apple/app-store-server-library';
import { androidpublisher, auth as googleAuth } from '@googleapis/androidpublisher';
import { config } from '../config/environment';

export type Platform = 'ios' | 'android' | 'dev';

export interface VerifiedPurchase {
  storeTransactionId: string;
  /** Google only: the purchase token (refund notices may name it instead of the order id). */
  purchaseToken?: string;
  productId: string;
  environment: string;
}

export class PurchaseVerificationError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = 'PurchaseVerificationError';
  }
}

// ── Apple ────────────────────────────────────────────────────────────────────
//
// Live purchases are "Production"; TestFlight and Apple's own reviewers buy in
// "Sandbox" (even on the live app). Each signed item says which it is; it is
// then checked with a verifier for exactly that environment.

const appleVerifiers = new Map<Environment, SignedDataVerifier>();

function appleRootCerts(): Buffer[] {
  const dir = path.resolve(config.iap.apple.rootCertsDir);
  const certs = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.cer')).map((f) => fs.readFileSync(path.join(dir, f)))
    : [];
  if (!certs.length) {
    throw new PurchaseVerificationError(
      `No Apple root certificates found in ${dir}. Download AppleRootCA-G3.cer from https://www.apple.com/certificateauthority/`,
      503,
    );
  }
  return certs;
}

function appleVerifier(env: Environment): SignedDataVerifier {
  let v = appleVerifiers.get(env);
  if (!v) {
    v = new SignedDataVerifier(appleRootCerts(), config.iap.apple.onlineChecks, env, config.iap.apple.bundleId, config.iap.apple.appAppleId);
    appleVerifiers.set(env, v);
  }
  return v;
}

/** Which environment a signed Apple item claims; it is then verified for exactly that one. */
function claimedEnvironment(jws: string, field: (p: Record<string, any>) => unknown): Environment {
  let claimed: unknown;
  try {
    const payload = JSON.parse(Buffer.from(jws.split('.')[1] ?? '', 'base64url').toString('utf8'));
    claimed = field(payload);
  } catch {
    throw new PurchaseVerificationError('Malformed Apple signed data');
  }
  if (claimed === Environment.PRODUCTION) return Environment.PRODUCTION;
  if (claimed === Environment.SANDBOX || claimed === Environment.XCODE) {
    if (!config.iap.apple.acceptSandbox) throw new PurchaseVerificationError('Sandbox purchases are not accepted');
    return Environment.SANDBOX;
  }
  throw new PurchaseVerificationError('Unknown Apple environment');
}

export async function decodeAppleTransaction(signedTransaction: string) {
  const env = claimedEnvironment(signedTransaction, (p) => p.environment);
  try {
    return await appleVerifier(env).verifyAndDecodeTransaction(signedTransaction);
  } catch (e) {
    if (e instanceof PurchaseVerificationError) throw e;
    throw new PurchaseVerificationError('Apple transaction failed signature verification');
  }
}

/** An App Store Server Notification (v2), checked against Apple's certificates. */
export async function decodeAppleNotification(signedPayload: string) {
  const env = claimedEnvironment(signedPayload, (p) => p.data?.environment ?? p.summary?.environment);
  try {
    return await appleVerifier(env).verifyAndDecodeNotification(signedPayload);
  } catch (e) {
    if (e instanceof PurchaseVerificationError) throw e;
    throw new PurchaseVerificationError('Apple notification failed signature verification');
  }
}

async function verifyApple(signedTransaction: string, expectedProductId: string): Promise<VerifiedPurchase> {
  const payload = await decodeAppleTransaction(signedTransaction);
  if (payload.bundleId !== config.iap.apple.bundleId) throw new PurchaseVerificationError('Wrong bundle id');
  if (payload.productId !== expectedProductId) throw new PurchaseVerificationError('Product does not match');
  if (payload.revocationDate) throw new PurchaseVerificationError('Purchase was refunded');
  if (!payload.transactionId) throw new PurchaseVerificationError('Missing transaction id');
  return {
    storeTransactionId: payload.transactionId,
    productId: payload.productId,
    environment: String(payload.environment ?? 'unknown'),
  };
}

// ── Google ───────────────────────────────────────────────────────────────────

let googleClient: ReturnType<typeof androidpublisher> | null = null;

export function getGoogleClient() {
  if (googleClient) return googleClient;
  if (!config.iap.google.serviceAccountFile || !fs.existsSync(config.iap.google.serviceAccountFile)) {
    throw new PurchaseVerificationError('GOOGLE_SERVICE_ACCOUNT_FILE is not set up on the server', 503);
  }
  const client = new googleAuth.GoogleAuth({
    keyFile: config.iap.google.serviceAccountFile,
    scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  });
  googleClient = androidpublisher({ version: 'v3', auth: client });
  return googleClient;
}

async function verifyGoogle(purchaseToken: string, productId: string): Promise<VerifiedPurchase> {
  let data;
  try {
    const res = await getGoogleClient().purchases.products.get({
      packageName: config.iap.google.packageName,
      productId,
      token: purchaseToken,
    });
    data = res.data;
  } catch (e) {
    if (e instanceof PurchaseVerificationError) throw e;
    throw new PurchaseVerificationError('Google Play could not find this purchase');
  }
  if (data.purchaseState !== 0) throw new PurchaseVerificationError('Purchase is not completed');
  // The order id is unique per purchase; fall back to the token if Google omits it (test purchases).
  return {
    storeTransactionId: data.orderId || purchaseToken,
    purchaseToken,
    productId,
    environment: data.purchaseType === 0 ? 'test' : 'production',
  };
}

// ── entry point ──────────────────────────────────────────────────────────────

export async function verifyPurchase(platform: Platform, productId: string, proof: string): Promise<VerifiedPurchase> {
  switch (platform) {
    case 'ios':
      return verifyApple(proof, productId);
    case 'android':
      return verifyGoogle(proof, productId);
    case 'dev':
      if (!config.iap.devPurchases) throw new PurchaseVerificationError('Dev purchases are disabled', 403);
      return { storeTransactionId: proof, productId, environment: 'dev' };
    default:
      throw new PurchaseVerificationError('Unknown platform');
  }
}
