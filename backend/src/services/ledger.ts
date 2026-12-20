// src/services/ledger.ts
//
// Every change to a user's gem balance goes through here, inside a single
// database transaction, keyed so the same request can be retried safely.

import { PoolClient } from 'pg';
import { pool } from '../config/database';

export type LedgerResult =
  | { ok: true; balance: number; duplicate: boolean }
  | { ok: false; reason: 'insufficient_gems' | 'user_not_found' | 'already_claimed' | 'daily_limit'; balance: number };

async function withTransaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function balanceOf(c: PoolClient, userId: string): Promise<number | null> {
  const r = await c.query('SELECT gems FROM users WHERE id = $1 FOR UPDATE', [userId]);
  return r.rows[0]?.gems ?? null;
}

interface Movement {
  userId: string;
  amount: number; // negative to spend
  reason: string;
  idempotencyKey: string;
  storyId?: string | null;
  sceneId?: string | null;
  choiceId?: string | null;
  metadata?: Record<string, unknown>;
}

async function applyMovement(c: PoolClient, m: Movement): Promise<LedgerResult> {
  const balance = await balanceOf(c, m.userId);
  if (balance === null) return { ok: false, reason: 'user_not_found', balance: 0 };

  const existing = await c.query(
    'SELECT 1 FROM transactions WHERE user_id = $1 AND idempotency_key = $2',
    [m.userId, m.idempotencyKey],
  );
  if (existing.rowCount) return { ok: true, balance, duplicate: true };

  if (balance + m.amount < 0) return { ok: false, reason: 'insufficient_gems', balance };

  const updated = await c.query(
    `UPDATE users
        SET gems = gems + $1,
            total_gems_earned = total_gems_earned + GREATEST($1, 0),
            total_gems_spent = total_gems_spent + GREATEST(-$1, 0),
            last_active_at = NOW()
      WHERE id = $2
      RETURNING gems`,
    [m.amount, m.userId],
  );
  await c.query(
    `INSERT INTO transactions (user_id, amount, reason, story_id, scene_id, choice_id, metadata, idempotency_key, synced)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)`,
    [m.userId, m.amount, m.reason, m.storyId ?? null, m.sceneId ?? null, m.choiceId ?? null, JSON.stringify(m.metadata ?? {}), m.idempotencyKey],
  );
  return { ok: true, balance: updated.rows[0].gems, duplicate: false };
}

export const Ledger = {
  move(m: Movement): Promise<LedgerResult> {
    return withTransaction((c) => applyMovement(c, m));
  },

  /**
   * Gems for a finished rewarded ad: once per AdMob transaction id, and at
   * most `dailyLimit` paid ads per user per UTC day. The count and the credit
   * happen in one transaction, with the user's row locked, so two callbacks
   * arriving together can't both slip under the limit.
   */
  creditAdReward(args: { userId: string; transactionId: string; amount: number; dailyLimit: number; adUnit: string }): Promise<LedgerResult> {
    return withTransaction(async (c) => {
      const balance = await balanceOf(c, args.userId);
      if (balance === null) return { ok: false, reason: 'user_not_found', balance: 0 };
      const key = `admob:${args.transactionId}`;
      const seen = await c.query('SELECT 1 FROM transactions WHERE user_id = $1 AND idempotency_key = $2', [args.userId, key]);
      if (seen.rowCount) return { ok: true, balance, duplicate: true };
      const today = await c.query(
        `SELECT COUNT(*)::int AS n FROM transactions
          WHERE user_id = $1 AND reason = 'ad_reward' AND created_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC')`,
        [args.userId],
      );
      if (today.rows[0].n >= args.dailyLimit) return { ok: false, reason: 'daily_limit', balance };
      return applyMovement(c, {
        userId: args.userId,
        amount: args.amount,
        reason: 'ad_reward',
        idempotencyKey: key,
        metadata: { adUnit: args.adUnit },
      });
    });
  },

  /** Rewarded ads already paid for today (UTC). */
  async adRewardsToday(userId: string): Promise<number> {
    const r = await pool.query(
      `SELECT COUNT(*)::int AS n FROM transactions
        WHERE user_id = $1 AND reason = 'ad_reward' AND created_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC')`,
      [userId],
    );
    return r.rows[0]?.n ?? 0;
  },

  /** Credit a verified store purchase exactly once per store transaction id. */
  creditStorePurchase(args: {
    userId: string;
    platform: 'ios' | 'android' | 'dev';
    storeTransactionId: string;
    productId: string;
    gems: number;
    environment?: string;
  }): Promise<LedgerResult> {
    return withTransaction(async (c) => {
      const inserted = await c.query(
        `INSERT INTO store_transactions (user_id, platform, store_transaction_id, product_id, gems, environment)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (platform, store_transaction_id) DO NOTHING
         RETURNING user_id`,
        [args.userId, args.platform, args.storeTransactionId, args.productId, args.gems, args.environment ?? null],
      );
      if (!inserted.rowCount) {
        const balance = (await balanceOf(c, args.userId)) ?? 0;
        return { ok: true, balance, duplicate: true };
      }
      return applyMovement(c, {
        userId: args.userId,
        amount: args.gems,
        reason: `purchase:${args.productId}`,
        idempotencyKey: `store:${args.platform}:${args.storeTransactionId}`,
        metadata: { platform: args.platform, environment: args.environment },
      });
    });
  },

  /** One reward per user, story and ending. */
  claimChapterReward(userId: string, storyId: string, endingId: string, gems: number): Promise<LedgerResult> {
    return withTransaction(async (c) => {
      const inserted = await c.query(
        `INSERT INTO chapter_rewards (user_id, story_id, ending_id, gems) VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING RETURNING user_id`,
        [userId, storyId, endingId, gems],
      );
      if (!inserted.rowCount) {
        return { ok: false, reason: 'already_claimed', balance: (await balanceOf(c, userId)) ?? 0 };
      }
      return applyMovement(c, {
        userId,
        amount: gems,
        reason: 'chapter_reward',
        idempotencyKey: `chapter:${storyId}:${endingId}`,
        storyId,
        metadata: { endingId },
      });
    });
  },
};
