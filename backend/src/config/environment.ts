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
    database: process.env.DB_NAME || 'storyloom',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    maxConnections: 20,
    idleTimeoutMillis: 30000,
  },

  redis: {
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
      bundleId: process.env.APPLE_BUNDLE_ID || 'com.banorinc.storyloom',
      /** Numeric App Store app id. Required to verify production purchases. */
      appAppleId: process.env.APPLE_APP_ID ? parseInt(process.env.APPLE_APP_ID, 10) : undefined,
      /** Folder holding Apple root certificates (.cer), e.g. AppleRootCA-G3.cer. */
      rootCertsDir: process.env.APPLE_ROOT_CERTS_DIR || './certs/apple',
      /** 'Sandbox' while testing, 'Production' when live. */
      environment: (process.env.APPLE_ENVIRONMENT || 'Sandbox') as 'Sandbox' | 'Production',
    },
    google: {
      packageName: process.env.ANDROID_PACKAGE_NAME || 'com.banorinc.storyloom',
      /** Path to a Google Play service-account JSON key with the Android Publisher API enabled. */
      serviceAccountFile: process.env.GOOGLE_SERVICE_ACCOUNT_FILE || '',
    },
    /** Accept fake 'dev' purchases. Refused in production no matter what. */
    devPurchases: process.env.IAP_DEV_PURCHASES === 'true' && nodeEnv !== 'production',
  },

  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    s3Bucket: process.env.AWS_S3_BUCKET || 'storyloom-stories',
  },
};