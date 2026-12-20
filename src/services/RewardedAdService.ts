// src/services/RewardedAdService.ts
//
// "Watch a video, get gems" with AdMob rewarded ads, on iOS and Android.
//
// The app never gives itself the gems. The ad carries the player's server
// account id; when the player finishes it, Google calls our backend
// (/api/ads/ssv) with a signed message, the backend checks the signature and
// the daily limit, and adds the gems. The app then just refreshes its balance.
//
// Consent comes first: Google's consent form (UK/EU players) and, on iOS,
// Apple's "Allow tracking?" prompt, both through AdsConsent.gatherConsent().

import { Platform } from 'react-native';
import mobileAds, { AdEventType, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import UserDataService from './UserDataService';
import { ADMOB_REWARDED_ANDROID, ADMOB_REWARDED_IOS, DEV_AD_REWARDS } from '../config';

export type AdStatus = { reward: number; dailyLimit: number; remainingToday: number };

export type WatchResult =
  | { status: 'rewarded'; gemsAdded: number }
  /** They earned it, but the server hasn't confirmed yet; the gems will appear shortly. */
  | { status: 'pending' }
  | { status: 'closed_early' }
  | { status: 'limit' }
  | { status: 'unavailable'; message: string };

function adUnitId(): string | null {
  if (__DEV__) return TestIds.REWARDED; // never click your own real ads
  const id = Platform.OS === 'ios' ? ADMOB_REWARDED_IOS : ADMOB_REWARDED_ANDROID;
  return id || null;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

class RewardedAdServiceImpl {
  private ready: Promise<boolean> | null = null;
  private watching = false;

  /** Consent first, then start the SDK. Safe to call many times. */
  init(): Promise<boolean> {
    this.ready ??= (async () => {
      try {
        const info = await AdsConsent.gatherConsent();
        if (!info.canRequestAds) return false;
        await mobileAds().initialize();
        return true;
      } catch (e) {
        console.warn('[ads] init failed', e);
        this.ready = null; // try again next time
        return false;
      }
    })();
    return this.ready;
  }

  /** Whether Settings should show an "Ad privacy choices" button (required in the UK/EU). */
  async privacyOptionsRequired(): Promise<boolean> {
    try {
      const info = await AdsConsent.getConsentInfo();
      return info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
    } catch {
      return false;
    }
  }

  async showPrivacyOptions(): Promise<void> {
    try {
      await AdsConsent.showPrivacyOptionsForm();
    } catch (e) {
      console.warn('[ads] privacy options failed', e);
    }
  }

  /** The reward and how many paid ads are left today, from the server. Null when offline. */
  async getStatus(): Promise<AdStatus | null> {
    const res = await UserDataService.authedFetch<AdStatus>('/ads/status');
    return res.ok && res.body?.data ? res.body.data : null;
  }

  /** Load and show one rewarded ad, then wait for the server to add the gems. */
  async watch(): Promise<WatchResult> {
    if (this.watching) return { status: 'unavailable', message: 'An ad is already playing.' };
    this.watching = true;
    try {
      const status = await this.getStatus();
      if (!status) return { status: 'unavailable', message: 'You need to be online to watch an ad for gems.' };
      if (status.remainingToday <= 0) return { status: 'limit' };

      const unit = adUnitId();
      if (!unit) return { status: 'unavailable', message: 'Ads are not set up in this build yet.' };
      if (!(await this.init())) return { status: 'unavailable', message: 'Ads are not available right now.' };

      // The server's account id tells Google's callback whose gems these are.
      await UserDataService.ensureSignedIn();
      const userId = UserDataService.getUserData().userId;
      const before = UserDataService.getGems();

      const earned = await this.play(unit, userId);
      if (earned === 'error') return { status: 'unavailable', message: 'No video is available right now. Please try again in a minute.' };
      if (!earned) return { status: 'closed_early' };

      if (DEV_AD_REWARDS) {
        const res = await UserDataService.authedFetch<{ reward: number; newBalance: number }>('/ads/dev-reward', { method: 'POST' });
        if (res.ok && res.body?.data) {
          await UserDataService.setBalanceFromServer(res.body.data.newBalance);
          return { status: 'rewarded', gemsAdded: res.body.data.reward };
        }
        return { status: 'pending' };
      }

      // Google's callback usually lands within a few seconds.
      for (const wait of [1500, 2000, 3000, 4000, 6000]) {
        await sleep(wait);
        await UserDataService.sync();
        const gained = UserDataService.getGems() - before;
        if (gained > 0) return { status: 'rewarded', gemsAdded: gained };
      }
      return { status: 'pending' };
    } finally {
      this.watching = false;
    }
  }

  /** Resolves true if the reward was earned, false if closed early, 'error' if no ad. */
  private play(unit: string, userId: string): Promise<boolean | 'error'> {
    return new Promise((resolve) => {
      const ad = RewardedAd.createForAdRequest(unit, {
        serverSideVerificationOptions: { userId, customData: `${Platform.OS}:${Date.now()}` },
      });
      let earned = false;
      let settled = false;
      let loadTimer: ReturnType<typeof setTimeout> | null = null;
      const subs: (() => void)[] = [];
      const finish = (value: boolean | 'error') => {
        if (settled) return;
        settled = true;
        if (loadTimer) clearTimeout(loadTimer);
        subs.forEach((off) => off());
        resolve(value);
      };
      subs.push(
        ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
          if (loadTimer) clearTimeout(loadTimer); // it's playing now; let it run as long as it needs
          ad.show().catch(() => finish('error'));
        }),
        ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
          earned = true;
        }),
        ad.addAdEventListener(AdEventType.CLOSED, () => finish(earned)),
        ad.addAdEventListener(AdEventType.ERROR, () => finish(earned ? true : 'error')),
      );
      ad.load();
      // Give up if nothing loads in 20 seconds.
      loadTimer = setTimeout(() => finish('error'), 20000);
    });
  }
}

const RewardedAdService = new RewardedAdServiceImpl();
export default RewardedAdService;
