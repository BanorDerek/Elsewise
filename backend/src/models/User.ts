// src/models/User.ts
import { query } from '../config/database';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export interface User {
  id: string;
  email: string | null;
  password_hash: string | null;
  device_id?: string | null;
  username: string;
  gems: number;
  total_gems_earned: number;
  total_gems_spent: number;
  subscription_tier: string;
  subscription_expires: Date | null;
  created_at: Date;
  last_active_at: Date;
  is_active: boolean;
}

export interface CreateUserInput {
  email: string;
  password: string;
  username?: string;
}

export class UserModel {
  static async create(input: CreateUserInput): Promise<User> {
    const { email, password, username } = input;
    const id = randomUUID();
    const password_hash = await bcrypt.hash(password, 10);
    const displayName = username || email.split('@')[0];

    const result = await query(
      `INSERT INTO users (id, email, password_hash, username, gems, total_gems_earned)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, email, password_hash, displayName, 100, 100]
    );

    return result.rows[0];
  }

  /** Anonymous account tied to one install of the app. */
  static async findOrCreateByDevice(deviceId: string): Promise<User> {
    const existing = await query('SELECT * FROM users WHERE device_id = $1 AND is_active = true', [deviceId]);
    if (existing.rows[0]) return existing.rows[0];
    const result = await query(
      `INSERT INTO users (id, device_id, gems, total_gems_earned)
       VALUES ($1, $2, 100, 100)
       ON CONFLICT (device_id) DO UPDATE SET last_active_at = NOW()
       RETURNING *`,
      [randomUUID(), deviceId],
    );
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [email]
    );
    return result.rows[0] || null;
  }

  static async findById(id: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE id = $1 AND is_active = true',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE username = $1 AND is_active = true',
      [username]
    );
    return result.rows[0] || null;
  }

  static async updateGems(id: string, amount: number): Promise<User | null> {
    const result = await query(
      `UPDATE users 
       SET gems = gems + $1, 
           total_gems_earned = total_gems_earned + CASE WHEN $1 > 0 THEN $1 ELSE 0 END,
           total_gems_spent = total_gems_spent + CASE WHEN $1 < 0 THEN ABS($1) ELSE 0 END,
           last_active_at = NOW()
       WHERE id = $2 AND gems + $1 >= 0
       RETURNING *`,
      [amount, id]
    );
    return result.rows[0] || null;
  }

  static async updateLastActive(id: string): Promise<void> {
    await query(
      'UPDATE users SET last_active_at = NOW() WHERE id = $1',
      [id]
    );
  }

  static async comparePassword(user: User, password: string): Promise<boolean> {
    if (!user.password_hash) return false; // device-only account
    return bcrypt.compare(password, user.password_hash);
  }

  static async getGemBalance(id: string): Promise<number> {
    const result = await query(
      'SELECT gems FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0]?.gems || 0;
  }
}