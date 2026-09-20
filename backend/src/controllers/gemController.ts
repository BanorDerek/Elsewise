// src/controllers/gemController.ts
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import { TransactionModel } from '../models/Transaction';
import { redis } from '../config/redis';
import { HTTP_STATUS, ERROR_CODES, GEM_CONSTANTS, CACHE_TTL } from '../utils/constants';
import Joi from 'joi';

// Validation schemas
const spendGemsSchema = Joi.object({
  amount: Joi.number().integer().min(1).max(30).required(),
  storyId: Joi.string().required(),
  choiceId: Joi.string().required(),
  choiceText: Joi.string().required(),
});

const earnGemsSchema = Joi.object({
  amount: Joi.number().integer().min(1).required(),
  reason: Joi.string().required(),
  storyId: Joi.string().optional(),
});

export class GemController {
  static async getBalance(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'USER_001',
            message: ERROR_CODES.USER_001,
          },
        });
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          balance: user.gems,
          totalEarned: user.total_gems_earned,
          totalSpent: user.total_gems_spent,
        },
      });
    } catch (error: any) {
      console.error('Get balance error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async spend(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      // Validate input
      const { error, value } = spendGemsSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { amount, storyId, choiceId, choiceText } = value;

      // Check if user has enough gems
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'USER_001',
            message: ERROR_CODES.USER_001,
          },
        });
      }

      if (user.gems < amount) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: 'GEM_001',
            message: ERROR_CODES.GEM_001,
          },
        });
      }

      // Deduct gems
      const updatedUser = await UserModel.updateGems(req.user.id, -amount);
      if (!updatedUser) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: 'GEM_001',
            message: ERROR_CODES.GEM_001,
          },
        });
      }

      // Record transaction
      const transaction = await TransactionModel.create({
        userId: req.user.id,
        amount: -amount,
        reason: `choice:${choiceId}`,
        storyId,
        choiceId,
        metadata: { choiceText },
      });

      // Update last active
      await UserModel.updateLastActive(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          newBalance: updatedUser.gems,
          transaction: {
            id: transaction.id,
            amount: transaction.amount,
            reason: transaction.reason,
            createdAt: transaction.created_at,
          },
        },
      });
    } catch (error: any) {
      console.error('Spend gems error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async earn(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      // Validate input
      const { error, value } = earnGemsSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { amount, reason, storyId } = value;

      // Add gems
      const updatedUser = await UserModel.updateGems(req.user.id, amount);
      if (!updatedUser) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: 'Failed to earn gems' },
        });
      }

      // Record transaction
      const transaction = await TransactionModel.create({
        userId: req.user.id,
        amount: amount,
        reason,
        storyId,
      });

      // Update last active
      await UserModel.updateLastActive(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          newBalance: updatedUser.gems,
          transaction: {
            id: transaction.id,
            amount: transaction.amount,
            reason: transaction.reason,
            createdAt: transaction.created_at,
          },
        },
      });
    } catch (error: any) {
      console.error('Earn gems error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getHistory(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await TransactionModel.findByUser(req.user.id, limit);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { transactions },
      });
    } catch (error: any) {
      console.error('Get history error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async sync(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      // Get unsynced transactions
      const unsynced = await TransactionModel.findUnsynced(req.user.id);

      if (unsynced.length === 0) {
        return res.status(HTTP_STATUS.OK).json({
          success: true,
          data: {
            synced: [],
            balance: (await UserModel.findById(req.user.id))?.gems || 0,
          },
        });
      }

      // Mark as synced
      const ids = unsynced.map(t => t.id);
      await TransactionModel.markSynced(ids);

      const user = await UserModel.findById(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          synced: unsynced,
          balance: user?.gems || 0,
        },
      });
    } catch (error: any) {
      console.error('Sync gems error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async claimDailyReward(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const userId = req.user.id;
      const dailyKey = `daily_reward:${userId}`;

      // Check if already claimed today
      const claimed = await redis.get(dailyKey);
      if (claimed) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: 'Daily reward already claimed today' },
        });
      }

      // Add gems
      const rewardAmount = GEM_CONSTANTS.DAILY_REWARD;
      const updatedUser = await UserModel.updateGems(userId, rewardAmount);
      if (!updatedUser) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: 'Failed to claim daily reward' },
        });
      }

      // Record transaction
      await TransactionModel.create({
        userId,
        amount: rewardAmount,
        reason: 'daily_reward',
        metadata: { type: 'daily' },
      });

      // Set claim expiry
      await redis.set(dailyKey, 'claimed', CACHE_TTL.DAILY_REWARD);

      // Update last active
      await UserModel.updateLastActive(userId);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          reward: rewardAmount,
          newBalance: updatedUser.gems,
          message: 'Daily reward claimed successfully!',
        },
      });
    } catch (error: any) {
      console.error('Claim daily reward error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}