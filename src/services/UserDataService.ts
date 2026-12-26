// src/services/UserDataService.ts
//
// The player's gems, purchases and account.
//
// The server is the source of truth for gems. The app keeps a local copy so
// it works offline:
//   - Spending is instant. Each spend is queued with a unique key and sent to
//     the server, which looks up the real price and applies it once.
//   - Gems are only ever added by the server (daily reward, chapter reward,
//     verified store purchase). The app never adds gems on its own.
//
// The player gets an anonymous account tied to this install the first time
// the app reaches the server; no sign-up needed.

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { API_URL, STARTING_GEMS } from '../config';
import { UserData } from '../engine/types';

const USER_DATA_KEY = 'elsewise:user:data';
const PENDING_SPENDS_KEY = 'elsewise:user:pending-spends';
const AUTH_TOKEN_KEY = 'elsewise:auth:token';
const DEVICE_ID_KEY = 'elsewise:device:id';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { message: string };
}

export interface PendingSpend {
  idempotencyKey: string;
  storyId: string;
  sceneId: string;
  choiceId: string;
  amount: number;
  createdAt: string;
}

type Listener = (user: UserData) => void;

function randomId(prefix = ''): string {
  // Not cryptographic; it only has to be unique per install and per spend.
  const part = () => Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}-${part()}-${part()}-${part()}`;
}

class UserDataService {
  private static instance: UserDataService;
  private userData: UserData | null = null;
  private pending: PendingSpend[] = [];
  private authToken: string | null = null;
  private initPromise: Promise<void> | null = null;
  private listeners = new Set<Listener>();
  private syncing: Promise<void> | null = null;

  static getInstance(): UserDataService {
    if (!UserDataService.instance) UserDataService.instance = new UserDataService();
    return UserDataService.instance;
  }

  // ── lifecycle ─────────────────────────────────────────────────────────────

  initialize(): Promise<void> {
    this.initPromise ??= (async () => {
      try {
        const [user, pending, token] = await Promise.all([
          AsyncStorage.getItem(USER_DATA_KEY),
          AsyncStorage.getItem(PENDING_SPENDS_KEY),
          AsyncStorage.getItem(AUTH_TOKEN_KEY),
        ]);
        this.userData = user ? JSON.parse(user) : this.newLocalUser();
        this.pending = pending ? JSON.parse(pending) : [];
        this.authToken = token;
        if (!user) await this.save();
      } catch (e) {
        console.warn('[UserData] could not load, starting fresh', e);
        this.userData = this.newLocalUser();
      }
      // Don't block the UI on the network.
      void this.sync();
    })();
    return this.initPromise;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const user = this.getUserData();
    this.listeners.forEach((l) => l(user));
  }

  private newLocalUser(): UserData {
    const now = new Date().toISOString();
    return {
      userId: randomId('local-'),
      gems: STARTING_GEMS,
      totalGemsEarned: STARTING_GEMS,
      totalGemsSpent: 0,
      createdAt: now,
      lastActiveAt: now,
      purchasedStories: [],
      ownedStories: [],
    };
  }

  getUserData(): UserData {
    if (!this.userData) this.userData = this.newLocalUser();
    return this.userData;
  }

  getGems(): number {
    return this.getUserData().gems;
  }

  getPendingSpends(): PendingSpend[] {
    return [...this.pending];
  }

  private async save() {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(this.getUserData()));
    await AsyncStorage.setItem(PENDING_SPENDS_KEY, JSON.stringify(this.pending));
  }

  /** The server's balance, minus anything spent here that it hasn't seen yet. */
  private async applyServerBalance(serverBalance: number) {
    const unsent = this.pending.reduce((sum, p) => sum + p.amount, 0);
    const user = this.getUserData();
    user.gems = Math.max(0, serverBalance - unsent);
    user.lastActiveAt = new Date().toISOString();
    await this.save();
    this.notify();
  }

  // ── network ───────────────────────────────────────────────────────────────

  private async online(): Promise<boolean> {
    try {
      const net = await NetInfo.fetch();
      return !!net.isConnected;
    } catch {
      return false;
    }
  }

  private async deviceId(): Promise<string> {
    let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = randomId('dev-');
      await AsyncStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  }

  /** This install's id (the server attaches it to the player's account). */
  getDeviceId(): Promise<string> {
    return this.deviceId();
  }

  /**
   * Switch this phone to another player's account (signed in with Apple,
   * Google or Game Center). Spends made here are sent first, so they land on
   * the account they were made with.
   */
  async useSession(token: string, account: { id: string; gems: number }) {
    await this.sync();
    this.authToken = token;
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    const user = this.getUserData();
    user.userId = account.id;
    user.purchasedStories = [];
    user.ownedStories = [];
    this.pending = [];
    await this.applyServerBalance(account.gems);
  }

  /** Paid choices and outfits, for the cloud save. */
  getOwnedItems(): { ownedChoices: string[]; ownedOutfits: string[] } {
    const u = this.getUserData();
    return { ownedChoices: [...(u.ownedChoices ?? [])], ownedOutfits: [...(u.ownedOutfits ?? [])] };
  }

  /** Puts back paid choices and outfits from a cloud save. */
  async setOwnedItems(items: { ownedChoices?: string[]; ownedOutfits?: string[] }) {
    const u = this.getUserData();
    u.ownedChoices = [...new Set(items.ownedChoices ?? [])];
    u.ownedOutfits = [...new Set(items.ownedOutfits ?? [])];
    await this.save();
    this.notify();
  }

  /** After the account is deleted: start again as a brand-new guest. */
  async resetToNewGuest() {
    this.authToken = null;
    this.pending = [];
    this.userData = this.newLocalUser();
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    await this.save();
    this.notify();
    void this.sync();
  }

  /** Signs in anonymously with this install's id. Returns false if offline or the server is down. */
  async ensureSignedIn(): Promise<boolean> {
    if (this.authToken) return true;
    if (!(await this.online())) return false;
    try {
      const res = await fetch(`${API_URL}/auth/device`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: await this.deviceId() }),
      });
      const body = (await res.json()) as ApiResponse<{ token: string; user: { id: string; gems: number } }>;
      if (!res.ok || !body.data) return false;
      this.authToken = body.data.token;
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, body.data.token);
      this.getUserData().userId = body.data.user.id;
      await this.applyServerBalance(body.data.user.gems);
      return true;
    } catch (e) {
      console.warn('[UserData] sign-in failed', e);
      return false;
    }
  }

  /** Authenticated request. Signs in first; on an expired token, signs in again once. */
  async authedFetch<T>(path: string, init: RequestInit = {}, retry = true): Promise<{ ok: boolean; status: number; body: ApiResponse<T> | null }> {
    if (!(await this.ensureSignedIn())) return { ok: false, status: 0, body: null };
    try {
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.authToken}`, ...(init.headers ?? {}) },
      });
      if (res.status === 401 && retry) {
        this.authToken = null;
        await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
        return this.authedFetch(path, init, false);
      }
      const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;
      return { ok: res.ok && !!body?.success, status: res.status, body };
    } catch (e) {
      console.warn(`[UserData] ${path} failed`, e);
      return { ok: false, status: 0, body: null };
    }
  }

  /** Send queued spends and refresh the balance from the server. */
  sync(): Promise<void> {
    this.syncing ??= (async () => {
      try {
        const batch = [...this.pending];
        const res = await this.authedFetch<{ results: { idempotencyKey: string; ok: boolean }[]; balance: number }>(
          '/gems/sync',
          {
            method: 'POST',
            body: JSON.stringify({
              spends: batch.map((p) => ({
                idempotencyKey: p.idempotencyKey,
                storyId: p.storyId,
                sceneId: p.sceneId,
                choiceId: p.choiceId,
              })),
            }),
          },
        );
        if (!res.ok || !res.body?.data) return;
        const sent = new Set(batch.map((p) => p.idempotencyKey));
        // Every spend in the batch has been handled (applied, or refused for
        // lack of gems); drop them and take the server's word for the balance.
        this.pending = this.pending.filter((p) => !sent.has(p.idempotencyKey));
        await this.applyServerBalance(res.body.data.balance);
      } finally {
        this.syncing = null;
      }
    })();
    return this.syncing;
  }

  // ── gems ──────────────────────────────────────────────────────────────────

  /**
   * Spend gems on a premium choice. Instant and works offline. Returns false
   * if the player doesn't have enough gems.
   */
  async spendGems(args: { amount: number; storyId: string; sceneId: string; choiceId: string }): Promise<boolean> {
    await this.initialize();
    const user = this.getUserData();
    if (args.amount <= 0 || user.gems < args.amount) return false;
    user.gems -= args.amount;
    user.totalGemsSpent += args.amount;
    this.pending.push({ ...args, idempotencyKey: randomId('spend-'), createdAt: new Date().toISOString() });
    await this.save();
    this.notify();
    void this.sync();
    return true;
  }

  // ── gem choices: paid once, unlocked for good ─────────────────────────────

  private choiceKey(storyId: string, sceneId: string, choiceId: string) {
    return `${storyId}/${sceneId}/${choiceId}`;
  }

  /** True if this gem choice was paid for before (any playthrough). */
  ownsChoice(storyId: string, sceneId: string, choiceId: string): boolean {
    return (this.getUserData().ownedChoices ?? []).includes(this.choiceKey(storyId, sceneId, choiceId));
  }

  /**
   * Pay for a gem choice once. Later playthroughs (restart, chapter replay)
   * get it free. Returns false if there aren't enough gems.
   */
  async buyChoice(args: { storyId: string; sceneId: string; choiceId: string; cost: number }): Promise<boolean> {
    if (this.ownsChoice(args.storyId, args.sceneId, args.choiceId)) return true;
    const paid = await this.spendGems({ amount: args.cost, storyId: args.storyId, sceneId: args.sceneId, choiceId: args.choiceId });
    if (!paid) return false;
    await this.rememberChoices(args.storyId, [{ sceneId: args.sceneId, choiceId: args.choiceId }]);
    return true;
  }

  /** Records gem choices already bought (also used to carry over older saves). */
  async rememberChoices(storyId: string, choices: { sceneId: string; choiceId: string }[]) {
    const user = this.getUserData();
    const owned = new Set(user.ownedChoices ?? []);
    const before = owned.size;
    for (const c of choices) owned.add(this.choiceKey(storyId, c.sceneId, c.choiceId));
    if (owned.size === before) return;
    user.ownedChoices = [...owned];
    await this.save();
    this.notify();
  }

  // ── outfits bought with gems ──────────────────────────────────────────────

  /** Outfits are bought once per story and character, then free forever. */
  ownsOutfit(storyId: string, characterId: string, outfitId: string): boolean {
    return (this.getUserData().ownedOutfits ?? []).includes(`${storyId}/${characterId}/${outfitId}`);
  }

  /**
   * Buy a wardrobe outfit. Uses the same offline-first spend as premium
   * choices; the server prices it from the story file ("outfit:<id>").
   */
  async buyOutfit(args: { storyId: string; sceneId: string; characterId: string; outfitId: string; cost: number }): Promise<boolean> {
    if (this.ownsOutfit(args.storyId, args.characterId, args.outfitId)) return true;
    const paid = await this.spendGems({
      amount: args.cost,
      storyId: args.storyId,
      sceneId: args.sceneId,
      choiceId: `outfit:${args.outfitId}`,
    });
    if (!paid) return false;
    const user = this.getUserData();
    user.ownedOutfits = [...(user.ownedOutfits ?? []), `${args.storyId}/${args.characterId}/${args.outfitId}`];
    await this.save();
    this.notify();
    return true;
  }

  /** First time a player reaches an ending, the server may award a few gems. */
  async claimChapterReward(storyId: string, endingId: string): Promise<number> {
    const res = await this.authedFetch<{ reward: number; newBalance: number }>('/gems/chapter-reward', {
      method: 'POST',
      body: JSON.stringify({ storyId, endingId }),
    });
    if (!res.ok || !res.body?.data) return 0;
    await this.applyServerBalance(res.body.data.newBalance);
    return res.body.data.reward;
  }

  async claimDailyReward(): Promise<{ success: boolean; reward: number; newBalance: number }> {
    const res = await this.authedFetch<{ reward: number; newBalance: number }>('/gems/daily', { method: 'POST' });
    if (!res.ok || !res.body?.data) return { success: false, reward: 0, newBalance: this.getGems() };
    await this.applyServerBalance(res.body.data.newBalance);
    return { success: true, reward: res.body.data.reward, newBalance: this.getGems() };
  }

  /** Called by PurchaseService after the server has verified a store purchase. */
  async setBalanceFromServer(serverBalance: number) {
    await this.applyServerBalance(serverBalance);
  }

  // ── stories bought with gems ────────────────────────────────────────────

  async purchaseStory(storyId: string, cost: number): Promise<boolean> {
    const user = this.getUserData();
    if (user.purchasedStories.includes(storyId)) return true;
    if (user.gems < cost) return false;
    await this.sync(); // settle offline spends first so the server balance is right
    const res = await this.authedFetch<{ newBalance?: number }>('/purchases/story', {
      method: 'POST',
      body: JSON.stringify({ storyId }),
    });
    if (!res.ok) return false;
    user.purchasedStories.push(storyId);
    user.ownedStories.push(storyId);
    if (res.body?.data?.newBalance !== undefined) await this.applyServerBalance(res.body.data.newBalance);
    else await this.save();
    return true;
  }

  isStoryPurchased(storyId: string): boolean {
    return this.getUserData().purchasedStories.includes(storyId);
  }

  isStoryOwned(storyId: string): boolean {
    return this.getUserData().ownedStories.includes(storyId);
  }
}

export default UserDataService.getInstance();
