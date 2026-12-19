// src/models/Subscription.ts
import { query } from '../config/database';
import { randomUUID } from 'crypto';

export interface Subscription {
  id: string;
  user_id: string;
  tier: string; // 'silver', 'gold', 'platinum'
  start_date: Date;
  end_date: Date | null;
  active: boolean;
  payment_id: string | null;
  created_at: Date;
}

export interface CreateSubscriptionInput {
  userId: string;
  tier: string;
  durationDays?: number;
  paymentId?: string;
}

export class SubscriptionModel {
  static async create(input: CreateSubscriptionInput): Promise<Subscription> {
    const { userId, tier, durationDays = 30, paymentId } = input;
    const id = randomUUID();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    const result = await query(
      `INSERT INTO subscriptions (id, user_id, tier, end_date, payment_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, userId, tier, endDate, paymentId || null]
    );

    return result.rows[0];
  }

  static async findByUser(userId: string): Promise<Subscription[]> {
    const result = await query(
      `SELECT * FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  static async findActiveByUser(userId: string): Promise<Subscription | null> {
    const result = await query(
      `SELECT * FROM subscriptions 
       WHERE user_id = $1 AND active = true AND (end_date IS NULL OR end_date > NOW())
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );
    return result.rows[0] || null;
  }

  static async getActiveTier(userId: string): Promise<string> {
    const subscription = await this.findActiveByUser(userId);
    return subscription?.tier || 'none';
  }

  static async cancel(userId: string): Promise<void> {
    await query(
      `UPDATE subscriptions SET active = false WHERE user_id = $1 AND active = true`,
      [userId]
    );
  }

  static async extend(userId: string, days: number): Promise<void> {
    await query(
      `UPDATE subscriptions 
       SET end_date = end_date + INTERVAL '$1 days'
       WHERE user_id = $2 AND active = true`,
      [days, userId]
    );
  }

  static async hasAccess(userId: string, requiredTier: string): Promise<boolean> {
    const tier = await this.getActiveTier(userId);
    const tierLevels = ['none', 'silver', 'gold', 'platinum'];
    return tierLevels.indexOf(tier) >= tierLevels.indexOf(requiredTier);
  }
}