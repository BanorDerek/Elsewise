// src/services/PurchaseService.ts
//
// Buying gems through the App Store / Google Play.
//
//   1. The store sells the pack and gives us a signed proof
//      (iOS: StoreKit 2 JWS, Android: purchase token).
//   2. We send the proof to our server, which checks it with Apple or Google
//      and credits the gems.
//   3. Only then do we "finish" the transaction with the store. If the app
//      dies in between, the store hands the purchase back on next launch and
//      we try again; the server never credits the same transaction twice.

import { Platform } from 'react-native';
import {
  ErrorCode,
  endConnection,
  fetchProducts,
  finishTransaction,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';
import { DEV_PURCHASES, GEM_PACKAGES } from '../config';
import UserDataService from './UserDataService';

export interface GemPack {
  productId: string;
  gems: number;
  bonus: number;
  displayPrice: string;
  /** False when the store didn't return this product (not set up yet, or offline). */
  available: boolean;
}

export type PurchaseOutcome =
  | { status: 'success'; gemsAdded: number; balance: number }
  | { status: 'cancelled' }
  | { status: 'pending' }
  | { status: 'error'; message: string };

type Waiter = (outcome: PurchaseOutcome) => void;

class PurchaseService {
  private connected = false;
  private listeners: { remove: () => void }[] = [];
  private waiting = new Map<string, Waiter>();

  async start(): Promise<void> {
    if (this.connected || DEV_PURCHASES) return;
    try {
      this.connected = await initConnection();
    } catch (e) {
      console.warn('[Purchases] store connection failed', e);
      this.connected = false;
      return;
    }
    this.listeners.push(
      purchaseUpdatedListener((purchase) => void this.onPurchase(purchase)),
      purchaseErrorListener((error) => this.onError(error)),
    );
  }

  async stop(): Promise<void> {
    this.listeners.forEach((l) => l.remove());
    this.listeners = [];
    if (this.connected) await endConnection();
    this.connected = false;
  }

  async getPacks(): Promise<GemPack[]> {
    const base = GEM_PACKAGES.map((p) => ({
      productId: p.productId,
      gems: p.gems,
      bonus: p.bonus,
      displayPrice: p.fallbackPrice,
      available: DEV_PURCHASES,
    }));
    if (DEV_PURCHASES) return base;
    await this.start();
    if (!this.connected) return base;
    try {
      const products = (await fetchProducts({ skus: base.map((p) => p.productId), type: 'in-app' })) ?? [];
      const byId = new Map(products.map((p) => [p.id, p]));
      return base.map((p) => {
        const product = byId.get(p.productId);
        return product ? { ...p, displayPrice: product.displayPrice, available: true } : p;
      });
    } catch (e) {
      console.warn('[Purchases] could not load products', e);
      return base;
    }
  }

  /** Starts a purchase and resolves once the server has credited the gems (or it failed). */
  async buy(productId: string): Promise<PurchaseOutcome> {
    if (DEV_PURCHASES) {
      return this.verifyWithServer('dev', productId, `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    }
    await this.start();
    if (!this.connected) return { status: 'error', message: 'The store is not available right now.' };
    if (!(await UserDataService.ensureSignedIn())) {
      return { status: 'error', message: 'You need to be online to buy gems.' };
    }
    return new Promise<PurchaseOutcome>((resolve) => {
      this.waiting.set(productId, resolve);
      requestPurchase({
        request: { apple: { sku: productId }, google: { skus: [productId] } },
        type: 'in-app',
      }).catch((e: unknown) => {
        this.settle(productId, { status: 'error', message: e instanceof Error ? e.message : 'Purchase failed' });
      });
    });
  }

  private settle(productId: string, outcome: PurchaseOutcome) {
    const waiter = this.waiting.get(productId);
    this.waiting.delete(productId);
    waiter?.(outcome);
  }

  private async onPurchase(purchase: Purchase) {
    const proof = purchase.purchaseToken;
    if (!proof) {
      // Android "pending" purchases (e.g. cash payments) arrive without a usable token yet.
      this.settle(purchase.productId, { status: 'pending' });
      return;
    }
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    const outcome = await this.verifyWithServer(platform, purchase.productId, proof);
    if (outcome.status === 'success') {
      try {
        await finishTransaction({ purchase, isConsumable: true });
      } catch (e) {
        // Safe to ignore: the store will replay it and the server won't double-credit.
        console.warn('[Purchases] finishTransaction failed', e);
      }
    }
    this.settle(purchase.productId, outcome);
  }

  private onError(error: PurchaseError) {
    const productId = error.productId ?? [...this.waiting.keys()][0];
    if (!productId) return;
    this.settle(
      productId,
      error.code === ErrorCode.UserCancelled ? { status: 'cancelled' } : { status: 'error', message: error.message },
    );
  }

  private async verifyWithServer(platform: 'ios' | 'android' | 'dev', productId: string, proof: string): Promise<PurchaseOutcome> {
    const res = await UserDataService.authedFetch<{ gemsAdded: number; newBalance: number }>('/purchases/gems', {
      method: 'POST',
      body: JSON.stringify({ platform, productId, proof }),
    });
    if (!res.ok || !res.body?.data) {
      return { status: 'error', message: res.body?.error?.message ??
          "We couldn't confirm this purchase yet. If you were charged, your gems will be added automatically the next time you open the app." };
    }
    await UserDataService.setBalanceFromServer(res.body.data.newBalance);
    return { status: 'success', gemsAdded: res.body.data.gemsAdded, balance: res.body.data.newBalance };
  }
}

export default new PurchaseService();
