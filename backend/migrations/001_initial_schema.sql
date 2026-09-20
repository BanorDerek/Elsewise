-- migrations/001_initial_schema.sql

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(50) UNIQUE,
  gems INTEGER DEFAULT 100 NOT NULL CHECK (gems >= 0),
  total_gems_earned INTEGER DEFAULT 100 NOT NULL,
  total_gems_spent INTEGER DEFAULT 0 NOT NULL,
  subscription_tier VARCHAR(20) DEFAULT 'none',
  subscription_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  last_active_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- Stories table
CREATE TABLE IF NOT EXISTS stories (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  tagline VARCHAR(255),
  cover_image VARCHAR(255),
  access_type VARCHAR(20) NOT NULL DEFAULT 'free',
  price INTEGER DEFAULT 0,
  subscription_tier VARCHAR(20) DEFAULT 'none',
  version VARCHAR(20) NOT NULL,
  download_url TEXT,
  file_size INTEGER DEFAULT 0,
  chapters INTEGER DEFAULT 1,
  genre JSONB DEFAULT '[]',
  mature_content BOOLEAN DEFAULT FALSE,
  estimated_play_time INTEGER DEFAULT 30,
  requires_internet BOOLEAN DEFAULT FALSE,
  downloadable BOOLEAN DEFAULT TRUE,
  offline_capable BOOLEAN DEFAULT TRUE,
  update_type VARCHAR(20) DEFAULT 'optional',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- Progress table
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id VARCHAR(50) NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  scene_id VARCHAR(50) NOT NULL,
  beat_index INTEGER DEFAULT 0,
  stats JSONB DEFAULT '{}',
  choices JSONB DEFAULT '[]',
  gem_choices JSONB DEFAULT '[]',
  unlocked_characters JSONB DEFAULT '[]',
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  last_played_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, story_id)
);

CREATE INDEX idx_progress_user ON progress(user_id);
CREATE INDEX idx_progress_story ON progress(story_id);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason VARCHAR(100) NOT NULL,
  story_id VARCHAR(50) REFERENCES stories(id),
  choice_id VARCHAR(50),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  synced BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_created ON transactions(created_at);

-- Purchases table
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id VARCHAR(50) NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  price INTEGER NOT NULL,
  purchased_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, story_id)
);

CREATE INDEX idx_purchases_user ON purchases(user_id);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier VARCHAR(20) NOT NULL,
  start_date TIMESTAMP DEFAULT NOW(),
  end_date TIMESTAMP,
  active BOOLEAN DEFAULT TRUE,
  payment_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, tier)
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);

-- Seed default story
INSERT INTO stories (id, title, tagline, cover_image, access_type, version, chapters, genre)
VALUES (
  'blood-of-orisha',
  'Blood of the Orísà',
  'Season 1: The Awakening',
  'ikoyi_bedroom_night',
  'base',
  '1.0.0',
  1,
  '["Supernatural", "Thriller", "Horror"]'
) ON CONFLICT (id) DO NOTHING;