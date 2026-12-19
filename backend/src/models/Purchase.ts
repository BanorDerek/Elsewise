// src/models/Purchase.ts
import { query } from '../config/database';
import { randomUUID } from 'crypto';

export interface Purchase {
  id: string;
  user_id: string;
  story_id: string;
  price: number;
  purchased_at: Date;
}

export interface CreatePurchaseInput {
  userId: string;
  storyId: string;
  price: number;
}

export class PurchaseModel {
  static async create(input: CreatePurchaseInput): Promise<Purchase> {
    const { userId, storyId, price } = input;
    const id = randomUUID();

    const result = await query(
      `INSERT INTO purchases (id, user_id, story_id, price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, userId, storyId, price]
    );

    return result.rows[0];
  }

  static async findByUser(userId: string): Promise<Purchase[]> {
    const result = await query(
      `SELECT * FROM purchases WHERE user_id = $1 ORDER BY purchased_at DESC`,
      [userId]
    );
    return result.rows;
  }

  static async findByUserAndStory(userId: string, storyId: string): Promise<Purchase | null> {
    const result = await query(
      `SELECT * FROM purchases WHERE user_id = $1 AND story_id = $2`,
      [userId, storyId]
    );
    return result.rows[0] || null;
  }

  static async getPurchasedStoryIds(userId: string): Promise<string[]> {
    const result = await query(
      `SELECT story_id FROM purchases WHERE user_id = $1`,
      [userId]
    );
    return result.rows.map(row => row.story_id);
  }

  static async deleteByUserAndStory(userId: string, storyId: string): Promise<void> {
    await query(
      `DELETE FROM purchases WHERE user_id = $1 AND story_id = $2`,
      [userId, storyId]
    );
  }
}