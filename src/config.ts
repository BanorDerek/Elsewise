// src/config.ts
import Config from 'react-native-config';

/** Backend base URL. Set API_URL in .env (see .env.example). */
export const API_URL: string = Config.API_URL || 'http://localhost:3000/api';

export const STARTING_GEMS = 100;

/**
 * Gem packs. Product ids must match App Store Connect / Play Console and the
 * server's GEM_PRODUCTS. The gems shown here are for display only; the
 * server decides what is actually credited.
 */
export const GEM_PACKAGES = [
  { productId: 'com.banorinc.storyloom.gems.small', gems: 50, bonus: 0, fallbackPrice: '$4.99' },
  { productId: 'com.banorinc.storyloom.gems.medium', gems: 120, bonus: 20, fallbackPrice: '$9.99' },
  { productId: 'com.banorinc.storyloom.gems.large', gems: 300, bonus: 50, fallbackPrice: '$19.99' },
  { productId: 'com.banorinc.storyloom.gems.mega', gems: 800, bonus: 150, fallbackPrice: '$49.99' },
] as const;

/**
 * Development builds only: buy gems without a real store, through the
 * backend's IAP_DEV_PURCHASES mode. Ignored in release builds.
 */
export const DEV_PURCHASES = __DEV__ && Config.DEV_PURCHASES === 'true';
