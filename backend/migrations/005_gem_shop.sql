-- migrations/005_gem_shop.sql
-- Gems bought on the website (banorinc.com/elsewise) with Paystack.
-- An order is made when the buyer clicks Pay; gems are added once Paystack
-- confirms the payment (webhook, or when the buyer comes back to the page).

CREATE TABLE IF NOT EXISTS shop_orders (
  reference VARCHAR(64) PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pack_id VARCHAR(40) NOT NULL,
  gems INTEGER NOT NULL CHECK (gems > 0),
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
  email VARCHAR(255) NOT NULL,
  provider VARCHAR(20) NOT NULL DEFAULT 'paystack',
  status VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_shop_orders_user ON shop_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_shop_orders_status ON shop_orders(status, created_at);

-- Web purchases are recorded with the store ones (one row per payment, so
-- gems are never added twice for the same payment).
ALTER TABLE store_transactions DROP CONSTRAINT IF EXISTS store_transactions_platform_check;
ALTER TABLE store_transactions ADD CONSTRAINT store_transactions_platform_check
  CHECK (platform IN ('ios', 'android', 'dev', 'paystack'));
