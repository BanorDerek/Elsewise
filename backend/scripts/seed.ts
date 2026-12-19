// scripts/seed.ts
// Upserts a catalog row for every story exported to backend/stories/
// (run `npm run stories:export` in the app folder first).
import fs from 'fs';
import path from 'path';
import { pool } from '../src/config/database';

const STORIES_DIR = path.join(__dirname, '../stories');

const seed = async () => {
  console.log('🌱 Seeding stories...');
  const files = fs.existsSync(STORIES_DIR) ? fs.readdirSync(STORIES_DIR).filter((f) => f.endsWith('.json')) : [];
  for (const file of files) {
    const s = JSON.parse(fs.readFileSync(path.join(STORIES_DIR, file), 'utf8'));
    await pool.query(
      `INSERT INTO stories (id, title, tagline, cover_image, access_type, version, chapters, genre, estimated_play_time, mature_content, downloadable)
       VALUES ($1, $2, $3, $4, 'base', '3.0.0', $5, $6, $7, $8, false)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title, tagline = EXCLUDED.tagline, cover_image = EXCLUDED.cover_image,
         chapters = EXCLUDED.chapters, genre = EXCLUDED.genre, estimated_play_time = EXCLUDED.estimated_play_time,
         version = EXCLUDED.version, updated_at = NOW()`,
      [s.id, s.title, s.tagline, s.coverImage, s.chapter?.number ?? 1, JSON.stringify(s.genre ?? []), s.estimatedPlayTime ?? 30, !!s.matureContent],
    );
    console.log(`  ✓ ${s.id}`);
  }
  console.log(`✅ Seeded ${files.length} stories`);
  await pool.end();
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
