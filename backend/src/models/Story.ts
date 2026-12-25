// src/models/Story.ts
import { query } from '../config/database';

export interface StoryMetadata {
  id: string;
  title: string;
  tagline: string;
  cover_image: string;
  access_type: string;
  price: number;
  subscription_tier: string;
  version: string;
  download_url: string;
  file_size: number;
  chapters: number;
  genre: string[];
  mature_content: boolean;
  estimated_play_time: number;
  requires_internet: boolean;
  downloadable: boolean;
  offline_capable: boolean;
  update_type: string;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
}

export class StoryModel {
  static async findAll(): Promise<StoryMetadata[]> {
    const result = await query(
      "SELECT * FROM stories WHERE is_active = true AND status = 'published' AND (release_at IS NULL OR release_at <= NOW()) ORDER BY sort_order, created_at"
    );
    return result.rows;
  }

  static async findById(id: string): Promise<StoryMetadata | null> {
    const result = await query(
      "SELECT * FROM stories WHERE id = $1 AND is_active = true AND status = 'published' AND (release_at IS NULL OR release_at <= NOW())",
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByAccessType(accessType: string): Promise<StoryMetadata[]> {
    const result = await query(
      'SELECT * FROM stories WHERE access_type = $1 AND is_active = true',
      [accessType]
    );
    return result.rows;
  }

  static async updateVersion(id: string, version: string): Promise<void> {
    await query(
      'UPDATE stories SET version = $1, updated_at = NOW() WHERE id = $2',
      [version, id]
    );
  }

  static async getAccessibleForUser(_userId: string): Promise<StoryMetadata[]> {
    // Get all stories, then filter in service layer
    return this.findAll();
  }

  static async getDownloadUrls(): Promise<{ id: string; download_url: string }[]> {
    const result = await query(
      'SELECT id, download_url FROM stories WHERE is_active = true AND download_url IS NOT NULL'
    );
    return result.rows;
  }
}