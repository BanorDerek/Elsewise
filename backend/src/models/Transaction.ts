// src/models/Transaction.ts
import { query } from '../config/database';
import { randomUUID } from 'crypto';

export interface GemTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  story_id: string | null;
  choice_id: string | null;
  metadata: Record<string, any>;
  created_at: Date;
  synced: boolean;
}

export interface CreateTransactionInput {
  userId: string;
  amount: number;
  reason: string;
  storyId?: string;
  choiceId?: string;
  metadata?: Record<string, any>;
}

export class TransactionModel {
  static async create(input: CreateTransactionInput): Promise<GemTransaction> {
    const { userId, amount, reason, storyId, choiceId, metadata } = input;
    const id = randomUUID();

    const result = await query(
      `INSERT INTO transactions (id, user_id, amount, reason, story_id, choice_id, metadata, synced)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, userId, amount, reason, storyId || null, choiceId || null, JSON.stringify(metadata || {}), false]
    );

    return result.rows[0];
  }

  static async findByUser(userId: string, limit: number = 50): Promise<GemTransaction[]> {
    const result = await query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  }

  static async findUnsynced(userId: string): Promise<GemTransaction[]> {
    const result = await query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 AND synced = false 
       ORDER BY created_at ASC`,
      [userId]
    );
    return result.rows;
  }

  static async markSynced(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(',');
    await query(
      `UPDATE transactions SET synced = true 
       WHERE id IN (${placeholders})`,
      ids
    );
  }

  static async getTotalSpent(userId: string): Promise<number> {
    const result = await query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND amount < 0`,
      [userId]
    );
    return Math.abs(parseInt(result.rows[0]?.total || '0'));
  }

  static async getTotalEarned(userId: string): Promise<number> {
    const result = await query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND amount > 0`,
      [userId]
    );
    return parseInt(result.rows[0]?.total || '0');
  }

  static async getTransactionCount(userId: string): Promise<number> {
    const result = await query(
      `SELECT COUNT(*) as count FROM transactions WHERE user_id = $1`,
      [userId]
    );
    return parseInt(result.rows[0]?.count || '0');
  }
}