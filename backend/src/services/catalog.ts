// src/services/catalog.ts
//
// The story catalog: what the app's library shows, who may read what, and
// building a new published version when a story changes.
//
//   store_group  builtin  ships inside the app (it can still get updates)
//                free     anyone can download it
//                paid     unlock with gems (gem_price) and/or a store
//                         purchase (product_id), then download
//   status       hidden | published (and release_at, if set, has passed)

import crypto from 'crypto';
import { PoolClient } from 'pg';
import { pool } from '../config/database';

export type StoreGroup = 'builtin' | 'free' | 'paid';

export interface CatalogEntry {
  id: string;
  title: string;
  tagline: string | null;
  synopsis: string | null;
  coverImage: string | null;
  group: StoreGroup;
  gemPrice: number | null;
  productId: string | null;
  version: number;
  sizeBytes: number;
  chapters: number;
  estimatedPlayTime: number;
  genre: string[];
  matureContent: boolean;
  featured: boolean;
  sortOrder: number;
  continuesFrom: string | null;
  /** The app engine version needed to play it. */
  minEngine: number;
  owned: boolean;
}

const LIVE = `status = 'published' AND (release_at IS NULL OR release_at <= NOW())`;

function toEntry(r: any, owned: Set<string>): CatalogEntry {
  return {
    id: r.id,
    title: r.title,
    tagline: r.tagline,
    synopsis: r.synopsis,
    coverImage: r.cover_image,
    group: r.store_group,
    gemPrice: r.gem_price,
    productId: r.product_id,
    version: r.content_version,
    sizeBytes: r.content_size,
    chapters: r.chapters,
    estimatedPlayTime: r.estimated_play_time,
    genre: r.genre ?? [],
    matureContent: !!r.mature_content,
    featured: !!r.featured,
    sortOrder: r.sort_order,
    continuesFrom: r.continues_from,
    minEngine: r.min_engine,
    owned: r.store_group !== 'paid' || owned.has(r.id),
  };
}

export async function ownedStoryIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const r = await pool.query('SELECT story_id FROM purchases WHERE user_id = $1', [userId]);
  return new Set(r.rows.map((x: { story_id: string }) => x.story_id));
}

/** Published stories that have content, in library order. */
export async function listCatalog(userId?: string): Promise<CatalogEntry[]> {
  const [rows, owned] = await Promise.all([
    pool.query(`SELECT * FROM stories WHERE ${LIVE} AND content_version > 0 ORDER BY sort_order, title`),
    ownedStoryIds(userId),
  ]);
  return rows.rows.map((r) => toEntry(r, owned));
}

export type ContentAccess =
  | { ok: true; version: number; content: unknown }
  | { ok: false; status: 401 | 403 | 404; message: string };

/** The newest version of a story, if this reader may have it. */
export async function storyContentFor(storyId: string, userId?: string): Promise<ContentAccess> {
  const s = await pool.query(`SELECT store_group, content_version FROM stories WHERE id = $1 AND ${LIVE}`, [storyId]);
  const story = s.rows[0];
  if (!story || !story.content_version) return { ok: false, status: 404, message: 'Story not found' };
  if (story.store_group === 'paid') {
    if (!userId) return { ok: false, status: 401, message: 'Sign in to download this story' };
    if (!(await ownedStoryIds(userId)).has(storyId)) {
      return { ok: false, status: 403, message: 'Unlock this story first' };
    }
  }
  const v = await pool.query('SELECT content FROM story_versions WHERE story_id = $1 AND version = $2', [
    storyId,
    story.content_version,
  ]);
  if (!v.rows[0]) return { ok: false, status: 404, message: 'Story not found' };
  return { ok: true, version: story.content_version, content: v.rows[0].content };
}

export function hashContent(content: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(content)).digest('hex');
}

/**
 * Builds and publishes a new version from the story's source, with any
 * dashboard text edits applied. Returns the new version number.
 */
export async function publishVersion(c: PoolClient, storyId: string, source: 'deploy' | 'dashboard'): Promise<number> {
  const src = await c.query('SELECT content FROM story_sources WHERE story_id = $1', [storyId]);
  if (!src.rows[0]) throw new Error(`No source for ${storyId}`);
  const content = await applyTextEdits(c, storyId, src.rows[0].content);
  const json = JSON.stringify(content);
  const next = await c.query(
    `UPDATE stories SET content_version = content_version + 1, content_size = $2,
            version = (content_version + 1)::text, updated_at = NOW()
      WHERE id = $1 RETURNING content_version`,
    [storyId, Buffer.byteLength(json)],
  );
  const version: number = next.rows[0].content_version;
  await c.query(
    'INSERT INTO story_versions (story_id, version, content, size_bytes, source) VALUES ($1, $2, $3, $4, $5)',
    [storyId, version, json, Buffer.byteLength(json), source],
  );
  return version;
}

/** Dashboard text edits come in a later step; until then the source is published as is. */
async function applyTextEdits(_c: PoolClient, _storyId: string, content: unknown): Promise<unknown> {
  return content;
}
