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
    platform: 'ios' | 'android' | 'dev' | 'paystack';
    storeTransactionId: string;
    productId: string;
    gems: number;
    environment?: string;
    purchaseToken?: string;
  }): Promise<LedgerResult> {
    return withTransaction(async (c) => {
      const inserted = await c.query(
        `INSERT INTO store_transactions (user_id, platform, store_transaction_id, product_id, gems, environment, purchase_token)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (platform, store_transaction_id) DO NOTHING
         RETURNING user_id`,
        [args.userId, args.platform, args.storeTransactionId, args.productId, args.gems, args.environment ?? null, args.purchaseToken ?? null],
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

  /**
   * Unlock a paid story with gems. The price comes from the catalog, the
   * story is recorded as owned and the gems are taken in one transaction, so
   * a reader is never charged twice or charged without getting the story.
   */
  unlockStoryWithGems(userId: string, storyId: string, price: number): Promise<LedgerResult & { owned?: boolean }> {
    return withTransaction(async (c) => {
      const balance = await balanceOf(c, userId);
      if (balance === null) return { ok: false, reason: 'user_not_found', balance: 0 };
      const owned = await c.query('SELECT 1 FROM purchases WHERE user_id = $1 AND story_id = $2', [userId, storyId]);
      if (owned.rowCount) return { ok: true, balance, duplicate: true, owned: true };
      const result = await applyMovement(c, {
        userId,
        amount: -price,
        reason: 'story_unlock',
        idempotencyKey: `unlock:${storyId}`,
        storyId,
      });
      if (!result.ok) return result;
      await c.query(
        `INSERT INTO purchases (user_id, story_id, price, source, reference) VALUES ($1, $2, $3, 'gems', NULL)
         ON CONFLICT (user_id, story_id) DO NOTHING`,
        [userId, storyId, price],
      );
      return { ...result, owned: true };
    });
  },

  /**
   * Unlock a story from a verified store purchase, once per store
   * transaction. A restored purchase on a new phone unlocks it for that
   * reader too.
   */
  unlockStoryFromStore(args: {
    userId: string;
    storyId: string;
    platform: 'ios' | 'android' | 'dev';
    storeTransactionId: string;
    productId: string;
    environment?: string;
    purchaseToken?: string;
  }): Promise<{ owned: true; duplicate: boolean }> {
    return withTransaction(async (c) => {
      const inserted = await c.query(
        `INSERT INTO store_transactions (user_id, platform, store_transaction_id, product_id, gems, environment, story_id, purchase_token)
         VALUES ($1, $2, $3, $4, 0, $5, $6, $7)
         ON CONFLICT (platform, store_transaction_id) DO NOTHING
         RETURNING user_id`,
        [args.userId, args.platform, args.storeTransactionId, args.productId, args.environment ?? null, args.storyId, args.purchaseToken ?? null],
      );
      const added = await c.query(
        `INSERT INTO purchases (user_id, story_id, price, source, reference) VALUES ($1, $2, 0, 'store', $3)
         ON CONFLICT (user_id, story_id) DO NOTHING RETURNING user_id`,
        [args.userId, args.storyId, `${args.platform}:${args.storeTransactionId}`],
      );
      return { owned: true, duplicate: !inserted.rowCount && !added.rowCount };
    });
  },

  /**
   * Apple or Google refunded a purchase: take its gems back (as many as the
   * player still has; never below zero) and lock a refunded story again.
   * Once per purchase. Finds it by store transaction id or Google purchase token.
   */
  refundStorePurchase(args: {
    platform: 'ios' | 'android';
    storeTransactionId?: string;
    purchaseToken?: string;
  }): Promise<{ found: boolean; alreadyRefunded?: boolean; gemsTaken?: number; storyLocked?: string | null }> {
    return withTransaction(async (c) => {
      const row = await c.query(
        `SELECT id, user_id, gems, story_id, store_transaction_id, refunded_at FROM store_transactions
          WHERE platform = $1 AND (store_transaction_id = $2 OR (purchase_token IS NOT NULL AND purchase_token = $3))
          LIMIT 1 FOR UPDATE`,
        [args.platform, args.storeTransactionId ?? '', args.purchaseToken ?? ''],
      );
      const t = row.rows[0];
      if (!t) return { found: false };
      if (t.refunded_at) return { found: true, alreadyRefunded: true };
      await c.query('UPDATE store_transactions SET refunded_at = NOW() WHERE id = $1', [t.id]);

      let gemsTaken = 0;
      if (t.gems > 0) {
        const balance = (await balanceOf(c, t.user_id)) ?? 0;
        gemsTaken = Math.min(balance, t.gems);
        if (gemsTaken > 0) {
          await applyMovement(c, {
            userId: t.user_id,
            amount: -gemsTaken,
            reason: 'store_refund',
            idempotencyKey: `refund:${args.platform}:${t.store_transaction_id}`,
            metadata: { purchasedGems: t.gems },
          });
        }
      }
      if (t.story_id) {
        await c.query(`DELETE FROM purchases WHERE user_id = $1 AND story_id = $2 AND source = 'store'`, [t.user_id, t.story_id]);
      }
      return { found: true, gemsTaken, storyLocked: t.story_id ?? null };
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
