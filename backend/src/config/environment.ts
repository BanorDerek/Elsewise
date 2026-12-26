// src/config/environment.ts
import dotenv from 'dotenv';
import { randomBytes } from 'crypto';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (nodeEnv === 'production') {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
  console.warn('⚠️  JWT_SECRET not set: using a random one. Logins will not survive a restart.');
  return randomBytes(48).toString('hex');
}

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv,

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'elsewise',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    maxConnections: 20,
    idleTimeoutMillis: 30000,
  },

  // Leave REDIS_HOST unset to run without Redis (one server only): counters
  // are then kept in memory. Set it when running more than one server.
  redis: {
    enabled: !!process.env.REDIS_HOST,
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  jwt: {
    secret: jwtSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  features: {
    enableDailyRewards: process.env.ENABLE_DAILY_REWARDS === 'true',
    enableSubscriptions: process.env.ENABLE_SUBSCRIPTIONS === 'true',
    enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',
  },

  iap: {
    apple: {
      bundleId: process.env.APPLE_BUNDLE_ID || 'com.banorinc.elsewise',
      /** Numeric App Store app id. Required to verify production purchases. */
      appAppleId: parseInt(process.env.APPLE_APP_ID || '6852210349', 10),
      /** Folder holding Apple root certificates (.cer), e.g. AppleRootCA-G3.cer. */
      rootCertsDir: process.env.APPLE_ROOT_CERTS_DIR || './certs/apple',
      /**
       * Accept TestFlight / sandbox purchases. Keep this on even when live:
       * Apple's reviewers buy with sandbox accounts on the live build.
       */
      acceptSandbox: process.env.APPLE_ACCEPT_SANDBOX !== 'false',
      /** Ask Apple whether its certificates were revoked (OCSP). Only tests turn this off. */
      onlineChecks: process.env.APPLE_ONLINE_CHECKS !== 'false' || nodeEnv === 'production',
    },
    google: {
      packageName: process.env.ANDROID_PACKAGE_NAME || 'com.banorinc.elsewise',
      /** Path to a Google Play service-account JSON key with the Android Publisher API enabled. */
      serviceAccountFile: process.env.GOOGLE_SERVICE_ACCOUNT_FILE || '',
    },
    /** Accept fake 'dev' purchases. Refused in production no matter what. */
    devPurchases: process.env.IAP_DEV_PURCHASES === 'true' && nodeEnv !== 'production',
  },

  // Gem shop website (banorinc.com/elsewise), paid with Paystack.
  paystack: {
    /** sk_test_… while testing, sk_live_… when live. Only ever on the server. */
    secretKey: process.env.PAYSTACK_SECRET_KEY || '',
    apiUrl: process.env.PAYSTACK_API_URL || 'https://api.paystack.co',
    /** Where Paystack sends the buyer back after paying. */
    shopUrl: process.env.SHOP_URL || 'https://banorinc.com/elsewise',
    /** Gem packs and Naira prices. */
    packsFile: process.env.SHOP_PACKS_FILE || './shop.packs.json',
  },

  // Optional sign-in (players start as guests and can link these).
  signIn: {
    apple: {
      /** Who Apple tokens may be issued to: the iOS bundle id, plus a Services ID if Android uses Apple sign-in. */
      audiences: (process.env.APPLE_SIGNIN_AUDIENCES || process.env.APPLE_BUNDLE_ID || 'com.banorinc.elsewise')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      /** For revoking Sign in with Apple when an account is deleted (Apple requires it). */
      teamId: process.env.APPLE_TEAM_ID || '',
      keyId: process.env.APPLE_SIGNIN_KEY_ID || '',
      keyFile: process.env.APPLE_SIGNIN_KEY_FILE || '',
    },
    google: {
      /** OAuth client ids whose tokens are accepted: the iOS client and the Web client (used by Android). */
      clientIds: (process.env.GOOGLE_SIGNIN_CLIENT_IDS || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    },
    /** Fake "dev" sign-in for local tests. Never in production. */
    devProvider: process.env.AUTH_DEV_SIGNIN === 'true' && nodeEnv !== 'production',
  },

  ads: {
    /** Gems for one finished rewarded ad. */
    rewardGems: parseInt(process.env.ADS_REWARD_GEMS || '5', 10),
    /** Rewarded ads a player can be paid for per UTC day. */
    dailyLimit: parseInt(process.env.ADS_DAILY_LIMIT || '5', 10),
    /**
     * Your AdMob rewarded ad unit ids (comma separated). When set, callbacks
     * for any other ad unit are refused. Leave empty while testing.
     */
    rewardedAdUnits: (process.env.ADMOB_REWARDED_AD_UNITS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      // AdMob's SSV callback sends just the numeric part after the slash.
      .map((s) => s.split('/').pop() as string),
    /** Fake "dev" rewards for test ads (which never send callbacks). Never in production. */
    devRewards: process.env.ADS_DEV_REWARDS === 'true' && nodeEnv !== 'production',
  },

  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    s3Bucket: process.env.AWS_S3_BUCKET || 'elsewise-stories',
  },
};