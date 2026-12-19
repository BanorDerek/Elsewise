// src/controllers/progressController.ts
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ProgressModel } from '../models/Progress';
import { UserModel } from '../models/User';
import { HTTP_STATUS } from '../utils/constants';
import Joi from 'joi';

// Validation schemas
const saveProgressSchema = Joi.object({
  sceneId: Joi.string().required(),
  beatIndex: Joi.number().min(0).required(),
  stats: Joi.object().required(),
  choices: Joi.array().required(),
  gemChoices: Joi.array().required(),
  unlockedCharacters: Joi.array().items(Joi.string()).required(),
  completed: Joi.boolean().required(),
});

export class ProgressController {
  static async getByStory(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const storyId = String(req.params.storyId);

      const progress = await ProgressModel.findByUserAndStory(req.user.id, storyId);
      
      if (!progress) {
        // Return default empty progress
        return res.status(HTTP_STATUS.OK).json({
          success: true,
          data: {
            progress: {
              sceneId: '',
              beatIndex: 0,
              stats: {},
              choices: [],
              gemChoices: [],
              unlockedCharacters: [],
              completed: false,
              completedAt: null,
              lastPlayedAt: null,
            },
          },
        });
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          progress: {
            sceneId: progress.scene_id,
            beatIndex: progress.beat_index,
            stats: progress.stats,
            choices: progress.choices,
            gemChoices: progress.gem_choices,
            unlockedCharacters: progress.unlocked_characters,
            completed: progress.completed,
            completedAt: progress.completed_at,
            lastPlayedAt: progress.last_played_at,
          },
        },
      });
    } catch (error: any) {
      console.error('Get progress error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getAll(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const progress = await ProgressModel.findByUser(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { progress },
      });
    } catch (error: any) {
      console.error('Get all progress error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async save(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const storyId = String(req.params.storyId);
      
      // Validate input
      const { error, value } = saveProgressSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const {
        sceneId,
        beatIndex,
        stats,
        choices,
        gemChoices,
        unlockedCharacters,
        completed,
      } = value;

      // Find or create progress
      const existing = await ProgressModel.findByUserAndStory(req.user.id, storyId);
      
      let progress;
      if (!existing) {
        // Create new progress
        progress = await ProgressModel.findOrCreate(req.user.id, storyId);
      }

      // Update progress
      progress = await ProgressModel.save({
        userId: req.user.id,
        storyId,
        sceneId,
        beatIndex,
        stats,
        choices,
        gemChoices,
        unlockedCharacters,
        completed,
      });

      // Update user's last active
      await UserModel.updateLastActive(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          progress: {
            sceneId: progress.scene_id,
            beatIndex: progress.beat_index,
            stats: progress.stats,
            choices: progress.choices,
            gemChoices: progress.gem_choices,
            unlockedCharacters: progress.unlocked_characters,
            completed: progress.completed,
            completedAt: progress.completed_at,
            lastPlayedAt: progress.last_played_at,
          },
          syncStatus: 'synced',
        },
      });
    } catch (error: any) {
      console.error('Save progress error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async delete(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const storyId = String(req.params.storyId);

      await ProgressModel.delete(req.user.id, storyId);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Progress deleted successfully',
      });
    } catch (error: any) {
      console.error('Delete progress error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async complete(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const storyId = String(req.params.storyId);

      await ProgressModel.markCompleted(req.user.id, storyId);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Story marked as completed',
      });
    } catch (error: any) {
      console.error('Complete story error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}