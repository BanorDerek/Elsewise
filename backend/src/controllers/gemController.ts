// src/controllers/gemController.ts
//
// Gems can only be added by the server: daily rewards, chapter rewards and
// verified store purchases. The app can spend gems, but the price of every
// premium choice is looked up here from the story file, never taken from
// the request.

import { Response } from 'express';
import Joi from 'joi';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import { TransactionModel } from '../models/Transaction';
import { redis } from '../config/redis';
import { Ledger } from '../services/ledger';
import { endingExists, premiumChoiceCost } from '../services/storyContent';
import { HTTP_STATUS, ERROR_CODES, GEM_CONSTANTS } from '../utils/constants';

const spendSchema = Joi.object({
  idempotencyKey: Joi.string().max(100).required(),
  storyId: Joi.string().max(50).required(),
  sceneId: Joi.string().max(100).required(),
  choiceId: Joi.string().max(100).required(),
});

const syncSchema = Joi.object({
  spends: Joi.array().items(spendSchema).max(200).default([]),
});

const chapterSchema = Joi.object({
  storyId: Joi.string().max(50).required(),
  endingId: Joi.string().max(100).required(),
});

type Spend = { idempotencyKey: string; storyId: string; sceneId: string; choiceId: string };

async function applySpend(userId: string, s: Spend) {
  const cost = premiumChoiceCost(s.storyId, s.sceneId, s.choiceId);
  if (cost === null) return { idempotencyKey: s.idempotencyKey, ok: false as const, reason: 'unknown_choice' as const };
  const result = await Ledger.move({
    userId,
    amount: -cost,
    reason: `choice:${s.choiceId}`,
    idempotencyKey: s.idempotencyKey,
    storyId: s.storyId,
    sceneId: s.sceneId,
    choiceId: s.choiceId,
  });
  return { idempotencyKey: s.idempotencyKey, cost, ...result };
}

function unauthorized(res: Response) {
  return res.status(HTTP_STATUS.UNAUTHORIZED).json({ success: false, error: { message: 'Not authenticated' } });
}

function serverError(res: Response, label: string, error: unknown) {
  console.error(`${label}:`, error);
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ success: false, error: { message: 'Internal server error' } });
}

export class GemController {
  static async getBalance(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, error: { code: 'USER_001', message: ERROR_CODES.USER_001 } });
      }
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { balance: user.gems, totalEarned: user.total_gems_earned, totalSpent: user.total_gems_spent },
      });
    } catch (error) {
      return serverError(res, 'Get balance error', error);
    }
  }

  /** Spend gems on one premium choice. Safe to retry with the same idempotencyKey. */
  static async spend(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const { error, value } = spendSchema.validate(req.body);
      if (error) return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: error.details[0].message } });

      const result = await applySpend(req.user.id, value);
      if (!result.ok) {
        const status = result.reason === 'insufficient_gems' ? HTTP_STATUS.BAD_REQUEST : HTTP_STATUS.NOT_FOUND;
        return res.status(status).json({
          success: false,
          error: { code: result.reason === 'insufficient_gems' ? 'GEM_001' : 'GEM_002', message: result.reason },
          data: { balance: 'balance' in result ? result.balance : undefined },
        });
      }
      return res.status(HTTP_STATUS.OK).json({ success: true, data: { newBalance: result.balance, cost: result.cost } });
    } catch (error) {
      return serverError(res, 'Spend gems error', error);
    }
  }

  /** Apply spends the app made while offline, in order, and return the real balance. */
  static async sync(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const { error, value } = syncSchema.validate(req.body);
      if (error) return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: error.details[0].message } });

      const results = [];
      for (const spend of value.spends as Spend[]) {
        const r = await applySpend(req.user.id, spend);
        results.push({ idempotencyKey: r.idempotencyKey, ok: r.ok, reason: r.ok ? undefined : r.reason });
      }
      const user = await UserModel.findById(req.user.id);
      return res.status(HTTP_STATUS.OK).json({ success: true, data: { results, balance: user?.gems ?? 0 } });
    } catch (error) {
      return serverError(res, 'Sync gems error', error);
    }
  }

  /** First time a player reaches a given ending, they earn a small reward. */
  static async claimChapterReward(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const { error, value } = chapterSchema.validate(req.body);
      if (error) return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: error.details[0].message } });
      if (!endingExists(value.storyId, value.endingId)) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, error: { message: 'Unknown ending' } });
      }
      const result = await Ledger.claimChapterReward(req.user.id, value.storyId, value.endingId, GEM_CONSTANTS.CHAPTER_REWARD);
      if (!result.ok) {
        return res.status(HTTP_STATUS.OK).json({ success: true, data: { reward: 0, newBalance: result.balance, alreadyClaimed: true } });
      }
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { reward: GEM_CONSTANTS.CHAPTER_REWARD, newBalance: result.balance, alreadyClaimed: false },
      });
    } catch (error) {
      return serverError(res, 'Chapter reward error', error);
    }
  }

  static async getHistory(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const limit = Math.min(parseInt(String(req.query.limit), 10) || 50, 200);
      const transactions = await TransactionModel.findByUser(req.user.id, limit);
      return res.status(HTTP_STATUS.OK).json({ success: true, data: { transactions } });
    } catch (error) {
      return serverError(res, 'Get history error', error);
    }
  }

  static async claimDailyReward(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return unauthorized(res);
      const day = new Date().toISOString().slice(0, 10);
      // One claim per user per UTC day. Redis stops double taps; the
      // idempotency key stops it even if Redis is flushed.
      const fresh = await redis.setIfAbsent(`daily_reward:${req.user.id}:${day}`, '1', 60 * 60 * 26);
      if (!fresh) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: 'Daily reward already claimed today' } });
      }
      const result = await Ledger.move({
        userId: req.user.id,
        amount: GEM_CONSTANTS.DAILY_REWARD,
        reason: 'daily_reward',
        idempotencyKey: `daily:${day}`,
      });
      if (!result.ok || result.duplicate) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: 'Daily reward already claimed today' } });
      }
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { reward: GEM_CONSTANTS.DAILY_REWARD, newBalance: result.balance },
      });
    } catch (error) {
      return serverError(res, 'Claim daily reward error', error);
    }
  }
}
