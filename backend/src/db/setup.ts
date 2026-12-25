// src/db/setup.ts
//
// Database setup that runs from the compiled app, so a host with no shell
// (cPanel "Setup Node.js App") can still migrate: set AUTO_MIGRATE=true and
// the server applies new migrations and refreshes the story catalog on boot.

import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';
import { hashContent, publishVersion } from '../services/catalog';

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

interface CatalogDefault {
  group?: 'builtin' | 'free' | 'paid';
  status?: 'hidden' | 'published';
  gemPrice?: number;
  productId?: string;
  sortOrder?: number;
  featured?: boolean;
}

function catalogDefaults(): Record<string, CatalogDefault> {
  const file = path.join(ROOT, 'catalog.defaults.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

/**
 * Brings the catalog in line with backend/stories/ after a deploy:
 *  - a new story gets a row, starting from catalog.defaults.json (or hidden
 *    and free), so a half-written story never appears by accident;
 *  - titles, covers and so on follow the story file;
 *  - group, price, status and order are never touched (the dashboard owns them);
 *  - when a story's content changed, a new version is published.
 * Returns how many stories got a new version.
 */
export async function seedStories(log: (m: string) => void = console.log): Promise<number> {
  const files = fs.existsSync(STORIES_DIR) ? fs.readdirSync(STORIES_DIR).filter((f) => f.endsWith('.json')) : [];
  const defaults = catalogDefaults();
  let published = 0;
  for (const file of files) {
    const s = JSON.parse(fs.readFileSync(path.join(STORIES_DIR, file), 'utf8'));
    const d = defaults[s.id] ?? {};
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO stories (id, title, tagline, synopsis, cover_image, access_type, version, chapters, genre,
                              estimated_play_time, mature_content, downloadable, continues_from, min_engine,
                              store_group, status, gem_price, product_id, sort_order, featured)
         VALUES ($1, $2, $3, $4, $5, 'base', '0', $6, $7, $8, $9, true, $10, $17, $11, $12, $13, $14, $15, $16)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title, tagline = EXCLUDED.tagline, synopsis = EXCLUDED.synopsis,
           cover_image = EXCLUDED.cover_image, chapters = EXCLUDED.chapters, genre = EXCLUDED.genre,
           estimated_play_time = EXCLUDED.estimated_play_time, mature_content = EXCLUDED.mature_content,
           continues_from = EXCLUDED.continues_from, min_engine = EXCLUDED.min_engine, updated_at = NOW()`,
        [
          s.id, s.title, s.tagline ?? null, s.synopsis ?? null, s.coverImage ?? null,
          Array.isArray(s.chapters) ? s.chapters.length : 1,
          JSON.stringify(s.genre ?? []), s.estimatedPlayTime ?? 30, !!s.matureContent,
          s.continues?.storyId ?? null,
          d.group ?? 'free', d.status ?? 'hidden', d.gemPrice ?? null, d.productId ?? null,
          d.sortOrder ?? 100, !!d.featured, s.engine ?? 1,
        ],
      );
      const hash = hashContent(s);
      const prev = await client.query('SELECT content_hash FROM story_sources WHERE story_id = $1', [s.id]);
      if (prev.rows[0]?.content_hash !== hash) {
        await client.query(
          `INSERT INTO story_sources (story_id, content, content_hash) VALUES ($1, $2, $3)
           ON CONFLICT (story_id) DO UPDATE SET content = EXCLUDED.content, content_hash = EXCLUDED.content_hash, updated_at = NOW()`,
          [s.id, JSON.stringify(s), hash],
        );
        const v = await publishVersion(client, s.id, 'deploy');
        log(`  ✓ ${s.id}: version ${v}`);
        published++;
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
  return published;
}
