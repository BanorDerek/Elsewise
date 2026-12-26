-- migrations/006_refunds.sql
-- When Apple or Google refunds a purchase, its gems are taken back (as many
-- as the player still has) and a refunded story is locked again.
ALTER TABLE store_transactions ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMP;
ALTER TABLE store_transactions ADD COLUMN IF NOT EXISTS purchase_token TEXT;
CREATE INDEX IF NOT EXISTS idx_store_transactions_token ON store_transactions(purchase_token) WHERE purchase_token IS NOT NULL;

-- When the server last asked Google Play for refunds.
CREATE TABLE IF NOT EXISTS job_state (
  name VARCHAR(50) PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
