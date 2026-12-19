// src/models/Progress.ts
import { query } from '../config/database';
import { randomUUID } from 'crypto';

export interface StoryProgress {
  id: string;
  user_id: string;
  story_id: string;
  scene_id: string;
  beat_index: number;
  stats: Record<string, number>;
  choices: any[];
  gem_choices: any[];
  unlocked_characters: string[];
  completed: boolean;
  completed_at: Date | null;
  last_played_at: Date;
}

export interface SaveProgressInput {
  userId: string;
  storyId: string;
  sceneId: string;
  beatIndex: number;
  stats: Record<string, number>;
  choices: any[];
  gemChoices: any[];
  unlockedCharacters: string[];
  completed: boolean;
}

export class ProgressModel {
  static async findOrCreate(userId: string, storyId: string): Promise<StoryProgress> {
    const existing = await this.findByUserAndStory(userId, storyId);
    if (existing) return existing;

    const id = randomUUID();
    const result = await query(
      `INSERT INTO progress (id, user_id, story_id, scene_id, beat_index, stats, choices, gem_choices, unlocked_characters)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [id, userId, storyId, '', 0, '{}', '[]', '[]', '[]']
    );

    return result.rows[0];
  }

  static async findByUserAndStory(userId: string, storyId: string): Promise<StoryProgress | null> {
    const result = await query(
      'SELECT * FROM progress WHERE user_id = $1 AND story_id = $2',
      [userId, storyId]
    );
    return result.rows[0] || null;
  }

  static async findByUser(userId: string): Promise<StoryProgress[]> {
    const result = await query(
      'SELECT * FROM progress WHERE user_id = $1 ORDER BY last_played_at DESC',
      [userId]
    );
    return result.rows;
  }

  static async save(input: SaveProgressInput): Promise<StoryProgress> {
    const { userId, storyId, sceneId, beatIndex, stats, choices, gemChoices, unlockedCharacters, completed } = input;

    const result = await query(
      `UPDATE progress 
       SET scene_id = $1,
           beat_index = $2,
           stats = $3,
           choices = $4,
           gem_choices = $5,
           unlocked_characters = $6,
           completed = $7,
           completed_at = CASE WHEN $7 THEN NOW() ELSE completed_at END,
           last_played_at = NOW()
       WHERE user_id = $8 AND story_id = $9
       RETURNING *`,
      [
        sceneId,
        beatIndex,
        JSON.stringify(stats),
        JSON.stringify(choices),
        JSON.stringify(gemChoices),
        JSON.stringify(unlockedCharacters),
        completed,
        userId,
        storyId
      ]
    );

    return result.rows[0];
  }

  static async delete(userId: string, storyId: string): Promise<void> {
    await query(
      'DELETE FROM progress WHERE user_id = $1 AND story_id = $2',
      [userId, storyId]
    );
  }

  static async markCompleted(userId: string, storyId: string): Promise<void> {
    await query(
      `UPDATE progress 
       SET completed = true, completed_at = NOW() 
       WHERE user_id = $1 AND story_id = $2`,
      [userId, storyId]
    );
  }
}