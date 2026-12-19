// src/utils/constants.ts

export const GEM_CONSTANTS = {
  STARTING_GEMS: 100,
  DAILY_REWARD: 5,
  MIN_PREMIUM_COST: 10,
  MAX_PREMIUM_COST: 30,
  STORY_PRICE_MIN: 50,
  STORY_PRICE_MAX: 100,
  CHAPTER_REWARD: 10,
};

/**
 * Gem packs sold in the App Store and Google Play. The product ids must
 * match the ones you create in App Store Connect and the Play Console.
 * The server, never the app, decides how many gems a product is worth.
 */
export const GEM_PRODUCTS: Record<string, { gems: number; bonus: number }> = {
  'com.banorinc.storyloom.gems.small': { gems: 50, bonus: 0 },
  'com.banorinc.storyloom.gems.medium': { gems: 120, bonus: 20 },
  'com.banorinc.storyloom.gems.large': { gems: 300, bonus: 50 },
  'com.banorinc.storyloom.gems.mega': { gems: 800, bonus: 150 },
};

export const SUBSCRIPTION_TIERS = {
  NONE: 'none',
  SILVER: 'silver',
  GOLD: 'gold',
  PLATINUM: 'platinum',
} as const;

export const STORY_ACCESS_TYPES = {
  BASE: 'base',
  FREE: 'free',
  PREMIUM: 'premium',
  SUBSCRIPTION: 'subscription',
  LIVE: 'live',
} as const;

export const ERROR_CODES = {
  AUTH_001: 'Invalid credentials',
  AUTH_002: 'Token expired',
  AUTH_003: 'Invalid token',
  AUTH_004: 'Email already exists',
  USER_001: 'User not found',
  STORY_001: 'Story not found',
  STORY_002: 'Story not accessible',
  STORY_003: 'Story already downloaded',
  GEM_001: 'Insufficient gems',
  GEM_002: 'Invalid transaction',
  PROGRESS_001: 'Progress not found',
  SYNC_001: 'Sync conflict',
  RATE_001: 'Rate limit exceeded',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const CACHE_TTL = {
  STORY_METADATA: 3600, // 1 hour
  USER_SESSION: 86400, // 24 hours
  RATE_LIMIT: 900, // 15 minutes
  DAILY_REWARD: 86400, // 24 hours
};