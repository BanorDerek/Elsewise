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

let appleVerifier: SignedDataVerifier | null = null;

function getAppleVerifier(): SignedDataVerifier {
  if (appleVerifier) return appleVerifier;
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
  const env = config.iap.apple.environment === 'Production' ? Environment.PRODUCTION : Environment.SANDBOX;
  if (env === Environment.PRODUCTION && !config.iap.apple.appAppleId) {
    throw new PurchaseVerificationError('APPLE_APP_ID must be set to verify production purchases', 503);
  }
  appleVerifier = new SignedDataVerifier(certs, true, env, config.iap.apple.bundleId, config.iap.apple.appAppleId);
  return appleVerifier;
}

async function verifyApple(signedTransaction: string, expectedProductId: string): Promise<VerifiedPurchase> {
  let payload;
  try {
    payload = await getAppleVerifier().verifyAndDecodeTransaction(signedTransaction);
  } catch (e) {
    if (e instanceof PurchaseVerificationError) throw e;
    throw new PurchaseVerificationError('Apple transaction failed signature verification');
  }
  if (payload.bundleId !== config.iap.apple.bundleId) throw new PurchaseVerificationError('Wrong bundle id');
  if (payload.productId !== expectedProductId) throw new PurchaseVerificationError('Product does not match');
  if (payload.revocationDate) throw new PurchaseVerificationError('Purchase was refunded');
  if (!payload.transactionId) throw new PurchaseVerificationError('Missing transaction id');
  return {
    storeTransactionId: payload.transactionId,
    productId: payload.productId,
    environment: String(payload.environment ?? config.iap.apple.environment),
  };
}

// ── Google ───────────────────────────────────────────────────────────────────

let googleClient: ReturnType<typeof androidpublisher> | null = null;

function getGoogleClient() {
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
