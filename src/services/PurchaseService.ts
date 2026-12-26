// src/services/PurchaseService.ts
//
// Buying gems and paid stories through the App Store / Google Play.
//
//   1. The store sells the pack and gives us a signed proof
//      (iOS: StoreKit 2 JWS, Android: purchase token).
//   2. We send the proof to our server, which checks it with Apple or Google
//      and credits the gems.
//   3. Only then do we "finish" the transaction with the store. If the app
//      dies in between, the store hands the purchase back on next launch and
//      we try again; the server never credits the same transaction twice.
//
// Gem packs are consumable. A story is bought once and kept (non-consumable),
// so "Restore purchases" can unlock it again on a new phone.

import { Platform } from 'react-native';
import {
  ErrorCode,
  endConnection,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';
import { DEV_PURCHASES, GEM_PACKAGES } from '../config';
import AccountService from './AccountService';
import UserDataService from './UserDataService';
import StoryStorageService from './StoryStorageService';

const STORY_PRODUCT_PREFIX = 'com.banorinc.elsewise.story.';
const isStoryProduct = (productId: string) => productId.startsWith(STORY_PRODUCT_PREFIX);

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
  | { status: 'unlocked'; storyId: string }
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

  /** The store's price for a paid story, e.g. "₦1,500" or "$2.99". Null if the store doesn't have it. */
  async storyPrice(productId: string): Promise<string | null> {
    if (DEV_PURCHASES) return 'Test price';
    await this.start();
    if (!this.connected) return null;
    try {
      const products = (await fetchProducts({ skus: [productId], type: 'in-app' })) ?? [];
      return products.find((p) => p.id === productId)?.displayPrice ?? null;
    } catch (e) {
      console.warn('[Purchases] could not load story price', e);
      return null;
    }
  }

  /**
   * Settings → Restore purchases: unlocks, on this account, every story this
   * App Store / Google Play account has bought. Returns how many.
   */
  async restoreStories(): Promise<number> {
    if (DEV_PURCHASES) return 0;
    await this.start();
    if (!this.connected) return 0;
    let restored = 0;
    try {
      const purchases = (await getAvailablePurchases()) ?? [];
      for (const purchase of purchases) {
        if (!isStoryProduct(purchase.productId) || !purchase.purchaseToken) continue;
        const outcome = await this.verifyStoryWithServer(Platform.OS === 'ios' ? 'ios' : 'android', purchase.productId, purchase.purchaseToken);
        if (outcome.status === 'unlocked') {
          restored++;
          await finishTransaction({ purchase, isConsumable: false }).catch(() => {});
        }
      }
    } catch (e) {
      console.warn('[Purchases] restore failed', e);
    }
    return restored;
  }

  /** Starts a purchase and resolves once the server has credited the gems or unlocked the story (or it failed). */
  async buy(productId: string): Promise<PurchaseOutcome> {
    if (DEV_PURCHASES) {
      const proof = `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return isStoryProduct(productId) ? this.verifyStoryWithServer('dev', productId, proof) : this.verifyWithServer('dev', productId, proof);
    }
    await this.start();
    if (!this.connected) return { status: 'error', message: 'The store is not available right now.' };
    if (!(await UserDataService.ensureSignedIn())) {
      return { status: 'error', message: 'You need to be online to buy this.' };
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
    const story = isStoryProduct(purchase.productId);
    const outcome = story
      ? await this.verifyStoryWithServer(platform, purchase.productId, proof)
      : await this.verifyWithServer(platform, purchase.productId, proof);
    if (outcome.status === 'success' || outcome.status === 'unlocked') {
      try {
        await finishTransaction({ purchase, isConsumable: !story });
      } catch (e) {
        // Safe to ignore: the store will replay it and the server won't double-credit.
        console.warn('[Purchases] finishTransaction failed', e);
      }
    }
    if (outcome.status === 'success' && !story) void AccountService.maybeNudge('purchase');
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

  private async verifyStoryWithServer(platform: 'ios' | 'android' | 'dev', productId: string, proof: string): Promise<PurchaseOutcome> {
    const res = await UserDataService.authedFetch<{ storyId: string }>('/catalog/purchase', {
      method: 'POST',
      body: JSON.stringify({ platform, productId, proof }),
    });
    if (!res.ok || !res.body?.data?.storyId) {
      return {
        status: 'error',
        message:
          res.body?.error?.message ??
          "We couldn't confirm this purchase yet. If you were charged, the story unlocks automatically the next time you open the app.",
      };
    }
    await StoryStorageService.markOwned(res.body.data.storyId);
    return { status: 'unlocked', storyId: res.body.data.storyId };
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
