-- migrations/004_accounts.sql
-- Optional sign-in for guest players: link Apple, Google or Game Center to
-- the guest account, a short Player ID for the gem shop and support, cloud
-- saves, and several devices per account.

-- A device signs in as the account it's attached to. Signing in with Apple or
-- Google on a new phone attaches that phone to the existing account.
CREATE TABLE IF NOT EXISTS user_devices (
  device_id VARCHAR(100) PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_devices_user ON user_devices(user_id);
INSERT INTO user_devices (device_id, user_id)
SELECT device_id, id FROM users WHERE device_id IS NOT NULL
ON CONFLICT (device_id) DO NOTHING;

-- Apple / Google / Game Center accounts linked to a player. One of each per
-- player, and each outside account belongs to one player only.
CREATE TABLE IF NOT EXISTS user_identities (
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('apple', 'google', 'gamecenter', 'dev')),
  subject VARCHAR(255) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255),
  -- Sign in with Apple only: kept so the link can be revoked when the
  -- player deletes their account (Apple requires it).
  refresh_token TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (provider, subject),
  UNIQUE (user_id, provider)
);

-- Short code players type into the gem shop or give to support.
ALTER TABLE users ADD COLUMN IF NOT EXISTS player_id VARCHAR(12);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_player_id ON users(player_id) WHERE player_id IS NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name VARCHAR(60);

-- One cloud save per player: every story's progress and the reader's settings.
CREATE TABLE IF NOT EXISTS cloud_saves (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  size_bytes INTEGER NOT NULL,
  device_id VARCHAR(100),
  saved_at TIMESTAMP NOT NULL DEFAULT NOW()
);
