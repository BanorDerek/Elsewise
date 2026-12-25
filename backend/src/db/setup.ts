// src/db/setup.ts
//
// Database setup that runs from the compiled app, so a host with no shell
// (cPanel "Setup Node.js App") can still migrate: set AUTO_MIGRATE=true and
// the server applies new migrations and refreshes the story catalog on boot.

import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

// dist/db/setup.js and src/db/setup.ts both sit two levels below backend/.
const ROOT = path.join(__dirname, '../..');
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const STORIES_DIR = path.join(ROOT, 'stories');

/** Runs each migrations/*.sql file once, in order, recording what has run. */
export async function runMigrations(log: (m: string) => void = console.log): Promise<void> {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(200) PRIMARY KEY,
    applied_at TIMESTAMP DEFAULT NOW()
  )`);
  const done = new Set((await pool.query('SELECT name FROM schema_migrations')).rows.map((r: { name: string }) => r.name));
  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    if (done.has(file)) continue;
    log(`📄 Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      log(`✅ ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error(`Migration ${file} failed: ${(error as Error).message}`);
    } finally {
      client.release();
    }
  }
}

/** Upserts a catalog row for every story in backend/stories/. */
export async function seedStories(log: (m: string) => void = console.log): Promise<number> {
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
    log(`  ✓ ${s.id}`);
  }
  return files.length;
}
