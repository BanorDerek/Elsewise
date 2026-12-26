// src/services/accounts.ts
//
// Players start as guests: the app signs in with its install id and gets an
// account straight away. Linking Apple, Google or Game Center to that
// account keeps it safe, and signing in with the same one on a new phone
// attaches that phone to the account (gems, stories and cloud save included).

import { randomInt, randomUUID } from 'crypto';
import { PoolClient } from 'pg';
import { pool } from '../config/database';
import { appleRefreshToken, appleRevoke, Provider, VerifiedIdentity } from './identity';

// ── Player ID ────────────────────────────────────────────────────────────────
// 8 characters with no look-alikes (no 0/O, 1/I/L), shown as XXXX-XXXX.

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function newPlayerId(): string {
  let s = '';
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export function formatPlayerId(raw: string): string {
  return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** "k7qm 3xpa", "K7QM-3XPA" → "K7QM3XPA"; null if it can't be a Player ID. */
export function parsePlayerId(input: string): string | null {
  const s = input.toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.length !== 8 || [...s].some((c) => !ALPHABET.includes(c))) return null;
  return s;
}

async function ensurePlayerId(userId: string): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await pool.query('SELECT player_id FROM users WHERE id = $1', [userId]);
    if (existing.rows[0]?.player_id) return existing.rows[0].player_id;
    try {
      const r = await pool.query(
        'UPDATE users SET player_id = $2 WHERE id = $1 AND player_id IS NULL RETURNING player_id',
        [userId, newPlayerId()],
      );
      if (r.rows[0]) return r.rows[0].player_id;
    } catch (e) {
      if ((e as { code?: string }).code !== '23505') throw e; // taken: try another
    }
  }
  throw new Error('Could not assign a Player ID');
}

// ── what the app shows ───────────────────────────────────────────────────────

export interface AccountSummary {
  id: string;
  playerId: string;
  gems: number;
  linked: Provider[];
  /** Email from Apple or Google, if they shared one. Shown in Settings only. */
  email: string | null;
  ownedStories: number;
  cloudSavedAt: string | null;
}

export async function accountSummary(userId: string): Promise<AccountSummary | null> {
  const u = await pool.query('SELECT id, gems FROM users WHERE id = $1 AND is_active = TRUE', [userId]);
  if (!u.rows[0]) return null;
  const [playerId, ids, owned, save] = await Promise.all([
    ensurePlayerId(userId),
    pool.query('SELECT provider, email FROM user_identities WHERE user_id = $1 ORDER BY created_at', [userId]),
    pool.query('SELECT COUNT(*)::int AS n FROM purchases WHERE user_id = $1', [userId]),
    pool.query('SELECT saved_at FROM cloud_saves WHERE user_id = $1', [userId]),
  ]);
  return {
    id: userId,
    playerId: formatPlayerId(playerId),
    gems: u.rows[0].gems,
    linked: ids.rows.map((r) => r.provider),
    email: ids.rows.find((r) => r.email)?.email ?? null,
    ownedStories: owned.rows[0].n,
    cloudSavedAt: save.rows[0]?.saved_at ? new Date(save.rows[0].saved_at).toISOString() : null,
  };
}

// ── devices ──────────────────────────────────────────────────────────────────

/** The account this install signs in as; a new guest account the first time. */
export async function accountForDevice(deviceId: string): Promise<{ id: string; email: string | null; gems: number }> {
  const found = await pool.query(
    `UPDATE user_devices d SET last_seen_at = NOW()
       FROM users u
      WHERE d.device_id = $1 AND u.id = d.user_id AND u.is_active = TRUE
      RETURNING u.id, u.email, u.gems`,
    [deviceId],
  );
  if (found.rows[0]) return found.rows[0];
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const user = await client.query(
      `INSERT INTO users (id, gems, total_gems_earned) VALUES ($1, 100, 100) RETURNING id, email, gems`,
      [randomUUID()],
    );
    const attached = await client.query(
      `INSERT INTO user_devices (device_id, user_id) VALUES ($1, $2)
       ON CONFLICT (device_id) DO NOTHING RETURNING user_id`,
      [deviceId, user.rows[0].id],
    );
    if (!attached.rows[0]) {
      // Another request for this device got there first: use its account.
      await client.query('ROLLBACK');
      return accountForDevice(deviceId);
    }
    await client.query('COMMIT');
    return user.rows[0];
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

async function attachDevice(client: PoolClient | typeof pool, deviceId: string, userId: string) {
  await client.query(
    `INSERT INTO user_devices (device_id, user_id) VALUES ($1, $2)
     ON CONFLICT (device_id) DO UPDATE SET user_id = EXCLUDED.user_id, last_seen_at = NOW()`,
    [deviceId, userId],
  );
}

// ── linking and signing in ───────────────────────────────────────────────────

export type LinkResult =
  | { status: 'linked' | 'already_linked'; account: AccountSummary }
  /** That Apple/Google/Game Center account already belongs to another player. */
  | { status: 'in_use'; other: AccountSummary };

export async function link(userId: string, identity: VerifiedIdentity): Promise<LinkResult> {
  const existing = await pool.query('SELECT user_id FROM user_identities WHERE provider = $1 AND subject = $2', [
    identity.provider,
    identity.subject,
  ]);
  const owner = existing.rows[0]?.user_id as string | undefined;
  if (owner && owner !== userId) {
    const other = await accountSummary(owner);
    if (other) return { status: 'in_use', other };
    // The owner was deleted; the identity row went with it, so fall through.
  }
  if (owner === userId) return { status: 'already_linked', account: (await accountSummary(userId))! };

  try {
    await pool.query(
      `INSERT INTO user_identities (provider, subject, user_id, email) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, provider) DO UPDATE SET subject = EXCLUDED.subject, email = EXCLUDED.email, refresh_token = NULL`,
      [identity.provider, identity.subject, userId, identity.email ?? null],
    );
  } catch (e) {
    // Linked to someone else at the same moment.
    if ((e as { code?: string }).code === '23505') return link(userId, identity);
    throw e;
  }
  if (identity.provider === 'apple' && identity.authorizationCode) {
    const token = await appleRefreshToken(identity.authorizationCode);
    if (token) {
      await pool.query(`UPDATE user_identities SET refresh_token = $3 WHERE provider = $1 AND subject = $2`, [
        'apple',
        identity.subject,
        token,
      ]);
    }
  }
  return { status: 'linked', account: (await accountSummary(userId))! };
}

/**
 * Switches this device to the account that owns the identity (a new phone, or
 * choosing to load an existing account). The device's guest account is left
 * as it was.
 */
export async function signIn(identity: VerifiedIdentity, deviceId: string) {
  const found = await pool.query(
    `SELECT u.id, u.email FROM user_identities i JOIN users u ON u.id = i.user_id
      WHERE i.provider = $1 AND i.subject = $2 AND u.is_active = TRUE`,
    [identity.provider, identity.subject],
  );
  const user = found.rows[0] as { id: string; email: string | null } | undefined;
  if (!user) return null;
  await attachDevice(pool, deviceId, user.id);
  return user;
}

// ── deleting ─────────────────────────────────────────────────────────────────

/** Deletes the player and everything that belongs to them. */
export async function deleteAccount(userId: string): Promise<void> {
  const apple = await pool.query(
    `SELECT refresh_token FROM user_identities WHERE user_id = $1 AND provider = 'apple' AND refresh_token IS NOT NULL`,
    [userId],
  );
  for (const r of apple.rows) await appleRevoke(r.refresh_token);
  // Devices, identities, progress, purchases, gem history and the cloud save
  // all go with the user (ON DELETE CASCADE).
  await pool.query('DELETE FROM users WHERE id = $1', [userId]);
}

// ── cloud save ───────────────────────────────────────────────────────────────

export const MAX_SAVE_BYTES = 2 * 1024 * 1024;

export async function getCloudSave(userId: string) {
  const r = await pool.query('SELECT data, saved_at FROM cloud_saves WHERE user_id = $1', [userId]);
  if (!r.rows[0]) return null;
  return { data: r.rows[0].data, savedAt: new Date(r.rows[0].saved_at).toISOString() };
}

export async function putCloudSave(userId: string, data: unknown, deviceId: string | null) {
  const json = JSON.stringify(data);
  const size = Buffer.byteLength(json);
  if (size > MAX_SAVE_BYTES) return { ok: false as const, size };
  const r = await pool.query(
    `INSERT INTO cloud_saves (user_id, data, size_bytes, device_id, saved_at) VALUES ($1, $2::jsonb, $3, $4, NOW())
     ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, size_bytes = EXCLUDED.size_bytes,
       device_id = EXCLUDED.device_id, saved_at = NOW()
     RETURNING saved_at`,
    [userId, json, size, deviceId],
  );
  return { ok: true as const, savedAt: new Date(r.rows[0].saved_at).toISOString(), size };
}
