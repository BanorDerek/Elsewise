// scripts/seed.ts
import { pool } from '../src/config/database';

const seedData = async () => {
  console.log('🌱 Seeding database...');

  // Add Blood of Orisha story
  await pool.query(`
    INSERT INTO stories (id, title, tagline, cover_image, access_type, version, chapters, genre, estimated_play_time)
    VALUES (
      'blood-of-orisha',
      'Blood of the Orísà',
      'Season 1: The Awakening',
      'ikoyi_bedroom_night',
      'base',
      '1.0.0',
      1,
      '["Supernatural", "Thriller", "Horror"]',
      45
    ) ON CONFLICT (id) DO UPDATE SET 
      title = EXCLUDED.title,
      tagline = EXCLUDED.tagline,
      version = EXCLUDED.version,
      updated_at = NOW()
  `);

  // Add a free story (placeholder)
  await pool.query(`
    INSERT INTO stories (id, title, tagline, cover_image, access_type, version, chapters, genre, price, estimated_play_time)
    VALUES (
      'echoes-of-the-heart',
      'Echoes of the Heart',
      'Love never forgets',
      'city_night',
      'free',
      '1.0.0',
      1,
      '["Drama", "Romance"]',
      0,
      30
    ) ON CONFLICT (id) DO NOTHING
  `);

  // Add a premium story (placeholder)
  await pool.query(`
    INSERT INTO stories (id, title, tagline, cover_image, access_type, version, chapters, genre, price, estimated_play_time, downloadable)
    VALUES (
      'shadows-of-the-past',
      'Shadows of the Past',
      'Some doors should never be opened',
      'dark_forest',
      'premium',
      '1.0.0',
      1,
      '["Horror", "Supernatural"]',
      50,
      40,
      true
    ) ON CONFLICT (id) DO NOTHING
  `);

  console.log('✅ Seeding completed');
  await pool.end();
};

seedData().catch(console.error);