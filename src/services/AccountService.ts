// src/services/AccountService.ts
//
// Readers start as guests. Linking Apple, Google or Game Center keeps their
// progress and gems safe: on a new phone, signing in with the same account
// loads everything back. Linked players' progress is saved to the server (a
// cloud save) when the app goes to the background and after each chapter.

import { Alert, AppState, NativeModules, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import appleAuth from '@invertase/react-native-apple-authentication';
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { API_URL, GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '../config';
import { SAVE_KEY_PREFIX } from '../engine/StoryEngine';
import UserDataService from './UserDataService';

export type Provider = 'apple' | 'google' | 'gamecenter';

export interface Account {
  id: string;
  /** Shown as XXXX-XXXX. For the gem shop and support; never changes. */
  playerId: string;
  gems: number;
  linked: string[];
  email: string | null;
  ownedStories: number;
  cloudSavedAt: string | null;
}

export type Credential = Record<string, unknown>;

export type LinkOutcome =
  | { status: 'linked'; account: Account }
  /** Cancelled by the reader: say nothing. */
  | { status: 'cancelled' }
  | { status: 'failed'; message: string }
  /**
   * That Apple/Google/Game Center account already has a player. `other` is
   * their summary; pass `credential` to switchTo() to load it on this phone.
   */
  | {
      status: 'in_use';
      other: Account;
      credential: Credential;
      provider: Provider;
    };

export const PROVIDER_NAMES: Record<string, string> = {
  apple: 'Apple',
  google: 'Google',
  gamecenter: 'Game Center',
};

const ACCOUNT_KEY = 'elsewise:account';
const NUDGE_KEY = 'elsewise:account:nudges';
const SETTINGS_KEYS = [
  '@elsewise:theme',
  '@elsewise:sound',
  '@elsewise:timedChoices',
  '@elsewise:autoDownload',
];
const NUDGE_GAP_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_NUDGES = 3;

/** Everything a cloud save holds. */
export interface CloudSave {
  version: 1;
  savedAt: string;
  /** Raw story saves, by storage key. */
  stories: Record<string, string>;
  settings: Record<string, string>;
  ownedChoices: string[];
  ownedOutfits: string[];
}

type Listener = (account: Account | null) => void;
type NudgeListener = (reason: 'chapter' | 'purchase') => void;

class CancelledError extends Error {}

class AccountService {
  private account: Account | null = null;
  private listeners = new Set<Listener>();
  private nudgeListeners = new Set<NudgeListener>();
  private initPromise: Promise<void> | null = null;
  private lastUploaded: string | null = null;
  private uploadTimer: ReturnType<typeof setTimeout> | null = null;

  initialize(): Promise<void> {
    this.initPromise ??= (async () => {
      try {
        const cached = await AsyncStorage.getItem(ACCOUNT_KEY);
        if (cached) this.account = JSON.parse(cached);
      } catch {}
      if (GOOGLE_WEB_CLIENT_ID) {
        GoogleSignin.configure({
          webClientId: GOOGLE_WEB_CLIENT_ID,
          iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
          scopes: [],
        });
      }
      AppState.addEventListener('change', state => {
        if (state === 'background') void this.uploadSave();
      });
      void this.refresh();
    })();
    return this.initPromise;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private async setAccount(account: Account | null) {
    this.account = account;
    if (account)
      await AsyncStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
    else await AsyncStorage.removeItem(ACCOUNT_KEY);
    this.listeners.forEach(l => l(account));
  }

  getAccount(): Account | null {
    return this.account;
  }

  isLinked(): boolean {
    return (this.account?.linked.length ?? 0) > 0;
  }

  async refresh(): Promise<Account | null> {
    const res = await UserDataService.authedFetch<{ account: Account }>(
      '/auth/account',
    );
    if (res.ok && res.body?.data?.account)
      await this.setAccount(res.body.data.account);
    return this.account;
  }

  // ── which sign-ins this phone offers ─────────────────────────────────────

  availableProviders(): Provider[] {
    const out: Provider[] = [];
    if (Platform.OS === 'ios' && appleAuth.isSupported) out.push('apple');
    if (
      GOOGLE_WEB_CLIENT_ID &&
      (Platform.OS === 'android' || GOOGLE_IOS_CLIENT_ID)
    )
      out.push('google');
    if (Platform.OS === 'ios' && NativeModules.GameCenterModule)
      out.push('gamecenter');
    return out;
  }

  private async credentialFor(provider: Provider): Promise<Credential> {
    if (provider === 'apple') {
      try {
        const r = await appleAuth.performRequest({
          requestedOperation: appleAuth.Operation.LOGIN,
          requestedScopes: [appleAuth.Scope.EMAIL],
        });
        if (!r.identityToken)
          throw new Error('Apple did not return a sign-in token');
        return {
          identityToken: r.identityToken,
          authorizationCode: r.authorizationCode ?? undefined,
        };
      } catch (e) {
        if ((e as { code?: string }).code === appleAuth.Error.CANCELED)
          throw new CancelledError();
        throw e;
      }
    }
    if (provider === 'google') {
      try {
        if (Platform.OS === 'android')
          await GoogleSignin.hasPlayServices({
            showPlayServicesUpdateDialog: true,
          });
        const r = await GoogleSignin.signIn();
        if (!isSuccessResponse(r)) throw new CancelledError();
        if (!r.data.idToken)
          throw new Error('Google did not return a sign-in token');
        return { idToken: r.data.idToken };
      } catch (e) {
        if (
          isErrorWithCode(e) &&
          (e.code === statusCodes.SIGN_IN_CANCELLED ||
            e.code === statusCodes.IN_PROGRESS)
        ) {
          throw new CancelledError();
        }
        throw e;
      }
    }
    try {
      return (await NativeModules.GameCenterModule.signIn()) as Credential;
    } catch (e) {
      if ((e as { code?: string }).code === 'gamecenter_cancelled')
        throw new CancelledError();
      throw e;
    }
  }

  // ── linking and switching ────────────────────────────────────────────────

  /** Link a sign-in to this phone's player. */
  async link(provider: Provider): Promise<LinkOutcome> {
    let credential: Credential;
    try {
      credential = await this.credentialFor(provider);
    } catch (e) {
      if (e instanceof CancelledError) return { status: 'cancelled' };
      return {
        status: 'failed',
        message: (e as Error).message || 'Sign-in failed',
      };
    }
    const res = await UserDataService.authedFetch<{
      account: Account;
      other?: Account;
    }>('/auth/link', {
      method: 'POST',
      body: JSON.stringify({ provider, credential }),
    });
    if (res.status === 409) {
      const other = (res.body as unknown as { data?: { other?: Account } })
        ?.data?.other;
      if (other) return { status: 'in_use', other, credential, provider };
    }
    if (!res.ok || !res.body?.data?.account) {
      return {
        status: 'failed',
        message:
          res.status === 0
            ? 'You need to be online to link an account.'
            : res.body?.error?.message ?? 'Linking failed',
      };
    }
    await this.setAccount(res.body.data.account);
    await this.uploadSave(true);
    return { status: 'linked', account: res.body.data.account };
  }

  /** Does this phone's guest have anything that switching would leave behind? */
  async guestHasProgress(): Promise<boolean> {
    const keys = await AsyncStorage.getAllKeys();
    if (keys.some(k => k.startsWith(SAVE_KEY_PREFIX))) return true;
    const owned = UserDataService.getOwnedItems();
    return (
      owned.ownedChoices.length + owned.ownedOutfits.length > 0 ||
      (this.account?.ownedStories ?? 0) > 0
    );
  }

  /**
   * Load the player that owns the sign-in on this phone: their gems, stories
   * and cloud save replace what's here.
   */
  async switchTo(
    provider: Provider,
    credential: Credential,
  ): Promise<{ ok: true; account: Account } | { ok: false; message: string }> {
    const deviceId = await UserDataService.getDeviceId();
    type SignInBody = {
      success?: boolean;
      data?: { token: string; account: Account };
      error?: { message: string };
    };
    let body: SignInBody | null;
    try {
      const res = await fetch(`${API_URL}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, credential, deviceId }),
      });
      body = (await res.json().catch(() => null)) as SignInBody | null;
    } catch {
      return {
        ok: false,
        message: 'You need to be online to load your account.',
      };
    }
    if (!body?.success || !body.data)
      return {
        ok: false,
        message: body?.error?.message ?? 'Could not load that account',
      };
    const { token, account } = body.data;
    await UserDataService.useSession(token, account);
    // Progress first, so screens that refresh on the account change read it.
    await this.downloadSave();
    await this.setAccount(account);
    return { ok: true, account };
  }

  // ── deleting ─────────────────────────────────────────────────────────────

  /** Deletes the account on the server and starts this phone over as a new guest. */
  async deleteAccount(): Promise<{ ok: boolean; message?: string }> {
    const res = await UserDataService.authedFetch('/auth/account', {
      method: 'DELETE',
      body: JSON.stringify({ confirm: 'DELETE' }),
    });
    if (!res.ok) {
      return {
        ok: false,
        message:
          res.status === 0
            ? 'You need to be online to delete your account.'
            : 'Could not delete the account. Please try again.',
      };
    }
    const keys = (await AsyncStorage.getAllKeys()).filter(
      k => k.startsWith(SAVE_KEY_PREFIX) || k === NUDGE_KEY,
    );
    if (keys.length) await AsyncStorage.removeMany(keys);
    if (GOOGLE_WEB_CLIENT_ID) await GoogleSignin.signOut().catch(() => {});
    this.lastUploaded = null;
    await this.setAccount(null);
    await UserDataService.resetToNewGuest();
    void this.refresh();
    return { ok: true };
  }

  // ── cloud save ───────────────────────────────────────────────────────────

  private async buildSave(): Promise<CloudSave> {
    const keys = await AsyncStorage.getAllKeys();
    const storyKeys = keys.filter(k => k.startsWith(SAVE_KEY_PREFIX));
    const wanted = [
      ...storyKeys,
      ...SETTINGS_KEYS.filter(k => keys.includes(k)),
    ];
    const values = wanted.length ? await AsyncStorage.getMany(wanted) : {};
    const stories: Record<string, string> = {};
    const settings: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (v === null || v === undefined) continue;
      if (k.startsWith(SAVE_KEY_PREFIX)) stories[k] = v;
      else settings[k] = v;
    }
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      stories,
      settings,
      ...UserDataService.getOwnedItems(),
    };
  }

  /** Sends this phone's progress to the server (linked players only; skipped when nothing changed). */
  async uploadSave(force = false): Promise<void> {
    if (!this.isLinked()) return;
    const save = await this.buildSave();
    const { savedAt, ...content } = save;
    const fingerprint = JSON.stringify(content);
    if (!force && fingerprint === this.lastUploaded) return;
    const res = await UserDataService.authedFetch<{ savedAt: string }>(
      '/auth/save',
      {
        method: 'PUT',
        body: JSON.stringify({
          data: { ...content, savedAt },
          deviceId: await UserDataService.getDeviceId(),
        }),
      },
    );
    if (res.ok) {
      this.lastUploaded = fingerprint;
      if (this.account && res.body?.data?.savedAt)
        await this.setAccount({
          ...this.account,
          cloudSavedAt: res.body.data.savedAt,
        });
    }
  }

  /** A short while after a chapter ends, save to the cloud. */
  uploadSoon() {
    if (this.uploadTimer) clearTimeout(this.uploadTimer);
    this.uploadTimer = setTimeout(() => {
      this.uploadTimer = null;
      void this.uploadSave();
    }, 3000);
  }

  /** Replaces this phone's progress with the account's cloud save, if it has one. */
  private async downloadSave(): Promise<void> {
    const res = await UserDataService.authedFetch<{
      save: { data: CloudSave } | null;
    }>('/auth/save');
    const save = res.ok ? res.body?.data?.save?.data : null;
    if (!save || save.version !== 1) return;
    const old = (await AsyncStorage.getAllKeys()).filter(k =>
      k.startsWith(SAVE_KEY_PREFIX),
    );
    if (old.length) await AsyncStorage.removeMany(old);
    const entries = [
      ...Object.entries(save.stories ?? {}),
      ...Object.entries(save.settings ?? {}),
    ].filter(
      ([k, v]) =>
        typeof v === 'string' &&
        (k.startsWith(SAVE_KEY_PREFIX) || SETTINGS_KEYS.includes(k)),
    );
    if (entries.length)
      await AsyncStorage.setMany(
        Object.fromEntries(entries) as Record<string, string>,
      );
    await UserDataService.setOwnedItems(save);
    this.lastUploaded = JSON.stringify((({ savedAt, ...rest }) => rest)(save));
  }

  // ── gentle reminders to link ─────────────────────────────────────────────

  onNudge(listener: NudgeListener): () => void {
    this.nudgeListeners.add(listener);
    return () => this.nudgeListeners.delete(listener);
  }

  /** After a chapter or a gem purchase: maybe suggest linking (a few times at most, days apart). */
  async maybeNudge(reason: 'chapter' | 'purchase'): Promise<void> {
    if (
      this.isLinked() ||
      !this.availableProviders().length ||
      !this.nudgeListeners.size
    )
      return;
    let state = { count: 0, last: 0 };
    try {
      const raw = await AsyncStorage.getItem(NUDGE_KEY);
      if (raw) state = JSON.parse(raw);
    } catch {}
    if (state.count >= MAX_NUDGES || Date.now() - state.last < NUDGE_GAP_MS)
      return;
    await AsyncStorage.setItem(
      NUDGE_KEY,
      JSON.stringify({ count: state.count + 1, last: Date.now() }),
    );
    this.nudgeListeners.forEach(l => l(reason));
  }
}

const instance = new AccountService();
export default instance;

// ── shared dialogs (used by Settings and the nudge) ─────────────────────────

/**
 * Runs the whole "link an account" flow with its dialogs: link, or, if that
 * sign-in already has a player, offer to load them here.
 */
export async function linkWithDialogs(provider: Provider): Promise<void> {
  const name = PROVIDER_NAMES[provider];
  const outcome = await instance.link(provider);
  if (outcome.status === 'cancelled') return;
  if (outcome.status === 'failed') {
    Alert.alert(`Couldn't link ${name}`, outcome.message);
    return;
  }
  if (outcome.status === 'linked') {
    Alert.alert(
      'Progress saved',
      `Your stories and gems are now linked to ${name}. On a new phone, sign in with ${name} to get them back.`,
    );
    return;
  }
  const { other, credential } = outcome;
  const load = async () => {
    const r = await instance.switchTo(provider, credential);
    if (!r.ok) Alert.alert('Could not load the account', r.message);
    else
      Alert.alert(
        'Welcome back',
        `Player ${r.account.playerId} is loaded on this phone.`,
      );
  };
  if (!(await instance.guestHasProgress())) {
    await load();
    return;
  }
  const stories = other.ownedStories
    ? `, ${other.ownedStories} unlocked ${
        other.ownedStories === 1 ? 'story' : 'stories'
      }`
    : '';
  Alert.alert(
    `This ${name} account already has a player`,
    `Player ${other.playerId} · ${other.gems} gems${stories}.\n\nLoad that player on this phone? What you did here as a guest will be replaced.`,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Load player', onPress: () => void load() },
    ],
  );
}
