-- migrations/003_story_catalog.sql
-- The story catalog the app downloads from: which stories are built in, free
-- or paid, their prices, whether they're published, and every published
-- version of each story's content. Postgres 10 compatible.

ALTER TABLE stories ADD COLUMN IF NOT EXISTS store_group VARCHAR(10) NOT NULL DEFAULT 'free';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS gem_price INTEGER;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS product_id VARCHAR(120);
ALTER TABLE stories ADD COLUMN IF NOT EXISTS status VARCHAR(10) NOT NULL DEFAULT 'hidden';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS release_at TIMESTAMP;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 100;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS synopsis TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS continues_from VARCHAR(50);
ALTER TABLE stories ADD COLUMN IF NOT EXISTS content_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS content_size INTEGER NOT NULL DEFAULT 0;
-- The oldest app story engine that can play this story (see src/engine/version.ts).
ALTER TABLE stories ADD COLUMN IF NOT EXISTS min_engine INTEGER NOT NULL DEFAULT 1;

ALTER TABLE stories DROP CONSTRAINT IF EXISTS stories_store_group_check;
ALTER TABLE stories ADD CONSTRAINT stories_store_group_check CHECK (store_group IN ('builtin', 'free', 'paid'));
ALTER TABLE stories DROP CONSTRAINT IF EXISTS stories_status_check;
ALTER TABLE stories ADD CONSTRAINT stories_status_check CHECK (status IN ('hidden', 'published'));
CREATE UNIQUE INDEX IF NOT EXISTS idx_stories_product ON stories(product_id) WHERE product_id IS NOT NULL;

-- The story as it came from the repo on the last deploy. Dashboard text edits
-- are laid over this when a new version is built.
CREATE TABLE IF NOT EXISTS story_sources (
  story_id VARCHAR(50) PRIMARY KEY REFERENCES stories(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  content_hash VARCHAR(64) NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Every published version. The app downloads the newest one.
CREATE TABLE IF NOT EXISTS story_versions (
  story_id VARCHAR(50) NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  content JSONB NOT NULL,
  size_bytes INTEGER NOT NULL,
  source VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (story_id, version)
);

-- purchases now records every way a reader can own a story.
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS source VARCHAR(20) NOT NULL DEFAULT 'gems';
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS reference VARCHAR(200);

-- Store receipts can now unlock a story instead of adding gems.
ALTER TABLE store_transactions DROP CONSTRAINT IF EXISTS store_transactions_gems_check;
ALTER TABLE store_transactions ADD CONSTRAINT store_transactions_gems_check CHECK (gems >= 0);
ALTER TABLE store_transactions ADD COLUMN IF NOT EXISTS story_id VARCHAR(50);

-- Starting line-up for the stories that already exist. Change any of it in
-- the dashboard; later deploys never overwrite these settings.
UPDATE stories SET status = 'published';
UPDATE stories SET store_group = 'builtin', sort_order = 10, featured = TRUE WHERE id = 'owambe-season';
-- Paid stories are unlocked with gems only for now (no store product).
UPDATE stories SET store_group = 'paid', gem_price = 150, sort_order = 20 WHERE id = 'owambe-season-2';
UPDATE stories SET sort_order = 30 WHERE id = 'blood-of-orisha';
UPDATE stories SET sort_order = 40 WHERE id = 'the-fourth-floor';
UPDATE stories SET sort_order = 50 WHERE id = 'harmattan-homecoming';
UPDATE stories SET sort_order = 60 WHERE id = 'neon-lagoon';
UPDATE stories SET sort_order = 70 WHERE id = 'the-bronze-job';
