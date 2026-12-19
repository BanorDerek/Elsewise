-- migrations/002_economy_and_devices.sql
-- Anonymous device accounts, idempotent gem spending, verified store
-- purchases, and one-time chapter rewards.

-- Device accounts: email/password become optional.
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS device_id VARCHAR(100) UNIQUE;

-- Every gem movement carries a key so a retried request is never applied twice.
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(100);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS scene_id VARCHAR(100);
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_idempotency
  ON transactions(user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- Store receipts, one row per store transaction, credited exactly once.
CREATE TABLE IF NOT EXISTS store_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(10) NOT NULL CHECK (platform IN ('ios', 'android', 'dev')),
  store_transaction_id VARCHAR(200) NOT NULL,
  product_id VARCHAR(100) NOT NULL,
  gems INTEGER NOT NULL CHECK (gems > 0),
  environment VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (platform, store_transaction_id)
);
CREATE INDEX IF NOT EXISTS idx_store_transactions_user ON store_transactions(user_id);

-- Chapter completion rewards: once per user, story and ending.
CREATE TABLE IF NOT EXISTS chapter_rewards (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id VARCHAR(50) NOT NULL,
  ending_id VARCHAR(100) NOT NULL,
  gems INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, story_id, ending_id)
);

-- Chapter rewards and choice spends reference bundled stories that may not be
-- seeded in the stories table yet; the story files are the source of truth.
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_story_id_fkey;
