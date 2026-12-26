// src/services/shop.ts
//
// The gem shop website: the buyer types a Player ID, picks a pack, pays with
// Paystack, and the gems land on that player's account. Gems are added only
// after Paystack itself confirms the payment for the full amount, and only
// once per payment, however many times the webhook or the page asks.

import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { pool } from '../config/database';
import { config } from '../config/environment';
import { Ledger } from './ledger';
import { formatPlayerId, parsePlayerId } from './accounts';
import { initializeTransaction, verifyTransaction } from './paystack';

export interface ShopPack {
  id: string;
  name: string;
  gems: number;
  bonus: number;
  /** In whole Naira. */
  price: number;
}

interface PackFile {
  currency: string;
  packs: ShopPack[];
}

let packCache: { at: number; file: PackFile } | null = null;

/** Packs and prices come from shop.packs.json (edit it and restart to change them). */
export function shopPacks(): PackFile {
  if (packCache && Date.now() - packCache.at < 60_000) return packCache.file;
  const file = path.resolve(config.paystack.packsFile);
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as PackFile;
  for (const p of parsed.packs) {
    if (!/^[a-z0-9-]+$/.test(p.id) || !(p.gems > 0) || !(p.bonus >= 0) || !(p.price > 0)) {
      throw new Error(`Bad pack in ${file}: ${JSON.stringify(p)}`);
    }
  }
  packCache = { at: Date.now(), file: parsed };
  return parsed;
}

/** What the page shows to confirm the right player before paying. Nothing private. */
export async function lookupPlayer(input: string) {
  const id = parsePlayerId(input);
  if (!id) return null;
  const r = await pool.query(
    `SELECT u.created_at,
            COALESCE(array_agg(i.provider) FILTER (WHERE i.provider IS NOT NULL AND i.provider <> 'dev'), '{}') AS linked
       FROM users u LEFT JOIN user_identities i ON i.user_id = u.id
      WHERE u.player_id = $1 AND u.is_active = TRUE
      GROUP BY u.id`,
    [id],
  );
  if (!r.rows[0]) return null;
  return {
    playerId: formatPlayerId(id),
    readerSince: new Date(r.rows[0].created_at).toISOString().slice(0, 7),
    linked: r.rows[0].linked as string[],
  };
}

export class ShopError extends Error {
  constructor(message: string, public readonly status = 400, public readonly code?: string) {
    super(message);
  }
}

/** Makes an order and asks Paystack for a payment page. */
export async function startCheckout(args: { playerId: string; packId: string; email: string }) {
  const id = parsePlayerId(args.playerId);
  if (!id) throw new ShopError('That Player ID is not valid', 400, 'bad_player_id');
  const user = await pool.query('SELECT id FROM users WHERE player_id = $1 AND is_active = TRUE', [id]);
  if (!user.rows[0]) throw new ShopError('No player has that Player ID', 404, 'no_player');
  const { currency, packs } = shopPacks();
  const pack = packs.find((p) => p.id === args.packId);
  if (!pack) throw new ShopError('Unknown gem pack', 400, 'bad_pack');

  const reference = `EW-${randomUUID()}`;
  const gems = pack.gems + pack.bonus;
  const amountKobo = Math.round(pack.price * 100);
  await pool.query(
    `INSERT INTO shop_orders (reference, user_id, pack_id, gems, amount_kobo, currency, email)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [reference, user.rows[0].id, pack.id, gems, amountKobo, currency, args.email],
  );
  const callback = new URL(config.paystack.shopUrl);
  callback.searchParams.set('reference', reference);
  const tx = await initializeTransaction({
    email: args.email,
    amountKobo,
    currency,
    reference,
    callbackUrl: callback.toString(),
    metadata: { playerId: formatPlayerId(id), packId: pack.id, gems, app: 'elsewise' },
  });
  return { reference, authorizationUrl: tx.authorization_url };
}

export type OrderStatus = 'pending' | 'paid' | 'failed';

/**
 * Checks the payment with Paystack and, if it succeeded for the right
 * amount, adds the gems (once). Safe to call any number of times.
 */
export async function settleOrder(reference: string): Promise<{ status: OrderStatus; gems: number; playerId: string } | null> {
  const found = await pool.query(
    `SELECT o.*, u.player_id FROM shop_orders o JOIN users u ON u.id = o.user_id WHERE o.reference = $1`,
    [reference],
  );
  const order = found.rows[0];
  if (!order) return null;
  const summary = (status: OrderStatus) => ({ status, gems: order.gems, playerId: formatPlayerId(order.player_id) });
  if (order.status === 'paid') return summary('paid');

  const tx = await verifyTransaction(reference);
  if (tx.status === 'success') {
    if (tx.amount !== order.amount_kobo || tx.currency !== order.currency) {
      console.error(`[shop] ${reference}: paid ${tx.amount} ${tx.currency}, expected ${order.amount_kobo} ${order.currency}`);
      await pool.query(`UPDATE shop_orders SET status = 'failed' WHERE reference = $1 AND status = 'pending'`, [reference]);
      return summary('failed');
    }
    await Ledger.creditStorePurchase({
      userId: order.user_id,
      platform: 'paystack',
      storeTransactionId: reference,
      productId: `web.${order.pack_id}`,
      gems: order.gems,
      environment: config.paystack.secretKey.startsWith('sk_live_') ? 'live' : 'test',
    });
    await pool.query(`UPDATE shop_orders SET status = 'paid', paid_at = NOW() WHERE reference = $1`, [reference]);
    return summary('paid');
  }
  // 'abandoned' just means not paid yet (the buyer may still pay), so it stays pending.
  if (['failed', 'reversed'].includes(tx.status)) {
    await pool.query(`UPDATE shop_orders SET status = 'failed' WHERE reference = $1 AND status = 'pending'`, [reference]);
    return summary('failed');
  }
  return summary('pending');
}
