// src/config.ts
import Config from 'react-native-config';

/** Backend base URL. Set API_URL in .env (see .env.example). */
export const API_URL: string = Config.API_URL || 'http://localhost:3000/api';

/**
 * Where story art is served from (Cloudflare R2). Set ASSETS_URL in .env to
 * change it, or to an empty value to use only the art bundled in the app.
 */
export const ASSETS_URL: string = (Config.ASSETS_URL ?? 'https://assets.banorinc.com').replace(/\/+$/, '');

export const STARTING_GEMS = 100;

/**
 * Gem packs. Product ids must match App Store Connect / Play Console and the
 * server's GEM_PRODUCTS. The gems shown here are for display only; the
 * server decides what is actually credited.
 */
export const GEM_PACKAGES = [
  { productId: 'com.banorinc.elsewise.gems.small', gems: 50, bonus: 0, fallbackPrice: '$4.99' },
  { productId: 'com.banorinc.elsewise.gems.medium', gems: 120, bonus: 20, fallbackPrice: '$9.99' },
  { productId: 'com.banorinc.elsewise.gems.large', gems: 300, bonus: 50, fallbackPrice: '$19.99' },
  { productId: 'com.banorinc.elsewise.gems.mega', gems: 800, bonus: 150, fallbackPrice: '$49.99' },
] as const;

/**
 * Development builds only: buy gems without a real store, through the
 * backend's IAP_DEV_PURCHASES mode. Ignored in release builds.
 */
export const DEV_PURCHASES = __DEV__ && Config.DEV_PURCHASES === 'true';

/**
 * AdMob rewarded ad units (from your AdMob account). Development builds always
 * use Google's test ads, so you never click your own real ads.
 */
export const ADMOB_REWARDED_IOS: string = Config.ADMOB_REWARDED_IOS || '';
export const ADMOB_REWARDED_ANDROID: string = Config.ADMOB_REWARDED_ANDROID || '';

/**
 * Development builds only: test ads never send Google's reward callback, so
 * ask the backend's dev endpoint for the gems instead (backend needs
 * ADS_DEV_REWARDS=true). Ignored in release builds.
 */
export const DEV_AD_REWARDS = __DEV__ && Config.DEV_AD_REWARDS === 'true';

/**
 * Google sign-in. OAuth client ids from Google Cloud → APIs & Services →
 * Credentials (they're public ids, not secrets). The Web client id is what
 * Android signs in with; iOS also needs its own iOS client id. Leave empty to
 * hide "Continue with Google".
 */
export const GOOGLE_WEB_CLIENT_ID: string = Config.GOOGLE_WEB_CLIENT_ID || '';
export const GOOGLE_IOS_CLIENT_ID: string = Config.GOOGLE_IOS_CLIENT_ID || '';
