// src/controllers/syncController.ts
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import { ProgressModel } from '../models/Progress';
import { TransactionModel } from '../models/Transaction';
import { PurchaseModel } from '../models/Purchase';
import { SubscriptionModel } from '../models/Subscription';
import { HTTP_STATUS } from '../utils/constants';
import Joi from 'joi';

const syncSchema = Joi.object({
  progress: Joi.array().optional(),
  transactions: Joi.array().optional(),
  purchasedStories: Joi.array().items(Joi.string()).optional(),
});

export class SyncController {
  static async fullSync(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const userId = req.user.id;

      // Get all user data
      const user = await UserModel.findById(userId);
      const progress = await ProgressModel.findByUser(userId);
      const transactions = await TransactionModel.findByUser(userId, 100);
      const purchases = await PurchaseModel.findByUser(userId);
      const subscription = await SubscriptionModel.findActiveByUser(userId);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          user: {
            id: user?.id,
            email: user?.email,
            username: user?.username,
            gems: user?.gems,
            totalEarned: user?.total_gems_earned,
            totalSpent: user?.total_gems_spent,
            subscriptionTier: subscription?.tier || 'none',
          },
          progress: progress.map(p => ({
            storyId: p.story_id,
            sceneId: p.scene_id,
            beatIndex: p.beat_index,
            stats: p.stats,
            choices: p.choices,
            gemChoices: p.gem_choices,
            unlockedCharacters: p.unlocked_characters,
            completed: p.completed,
            completedAt: p.completed_at,
            lastPlayedAt: p.last_played_at,
          })),
          transactions: transactions.map(t => ({
            id: t.id,
            amount: t.amount,
            reason: t.reason,
            createdAt: t.created_at,
            synced: t.synced,
          })),
          purchases: purchases.map(p => p.story_id),
        },
      });
    } catch (error: any) {
      console.error('Full sync error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async syncProgress(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const { error, value } = syncSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { progress } = value;
      const userId = req.user.id;

      const syncedProgress = [];
      if (progress && Array.isArray(progress)) {
        for (const p of progress) {
          const saved = await ProgressModel.save({
            userId,
            storyId: p.storyId,
            sceneId: p.sceneId || '',
            beatIndex: p.beatIndex || 0,
            stats: p.stats || {},
            choices: p.choices || [],
            gemChoices: p.gemChoices || [],
            unlockedCharacters: p.unlockedCharacters || [],
            completed: p.completed || false,
          });
          syncedProgress.push(saved);
        }
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          synced: syncedProgress.length,
          progress: syncedProgress,
        },
      });
    } catch (error: any) {
      console.error('Sync progress error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async syncTransactions(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      // Get unsynced transactions
      const unsynced = await TransactionModel.findUnsynced(req.user.id);

      if (unsynced.length > 0) {
        const ids = unsynced.map(t => t.id);
        await TransactionModel.markSynced(ids);
      }

      const user = await UserModel.findById(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          synced: unsynced.length,
          balance: user?.gems || 0,
        },
      });
    } catch (error: any) {
      console.error('Sync transactions error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}