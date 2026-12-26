// src/controllers/purchaseController.ts
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { PurchaseModel } from '../models/Purchase';
import { StoryModel } from '../models/Story';
import { UserModel } from '../models/User';
import { TransactionModel } from '../models/Transaction';
import { HTTP_STATUS, ERROR_CODES, STORY_ACCESS_TYPES } from '../utils/constants';
import Joi from 'joi';
import { GEM_PRODUCTS } from '../utils/constants';
import { Ledger } from '../services/ledger';
import { PurchaseVerificationError, verifyPurchase } from '../services/storeVerifier';

const gemPurchaseSchema = Joi.object({
  platform: Joi.string().valid('ios', 'android', 'dev').required(),
  productId: Joi.string().valid(...Object.keys(GEM_PRODUCTS)).required(),
  /** iOS: StoreKit 2 signed transaction (JWS). Android: purchase token. */
  proof: Joi.string().max(20000).required(),
});

const purchaseStorySchema = Joi.object({
  storyId: Joi.string().required(),
});

export class PurchaseController {
  /**
   * Credit gems for a store purchase after Apple or Google confirms it.
   * The gem amount comes from GEM_PRODUCTS on the server, never the app.
   * Credited once per store transaction, however many times the app retries.
   */
  static async verifyGemPurchase(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ success: false, error: { message: 'Not authenticated' } });
      }
      const { error, value } = gemPurchaseSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: error.details[0].message } });
      }
      const verified = await verifyPurchase(value.platform, value.productId, value.proof);
      const product = GEM_PRODUCTS[verified.productId];
      const result = await Ledger.creditStorePurchase({
        userId: req.user.id,
        platform: value.platform,
        storeTransactionId: verified.storeTransactionId,
        productId: verified.productId,
        gems: product.gems + product.bonus,
        environment: verified.environment,
        purchaseToken: verified.purchaseToken,
      });
      if (!result.ok) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: result.reason } });
      }
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { gemsAdded: result.duplicate ? 0 : product.gems + product.bonus, newBalance: result.balance, duplicate: result.duplicate },
      });
    } catch (e) {
      if (e instanceof PurchaseVerificationError) {
        return res.status(e.status).json({ success: false, error: { message: e.message } });
      }
      console.error('Verify gem purchase error:', e);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ success: false, error: { message: 'Internal server error' } });
    }
  }

  static async purchaseStory(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      // Validate input
      const { error, value } = purchaseStorySchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { storyId } = value;

      // Check if story exists and is purchasable
      const story = await StoryModel.findById(storyId);
      if (!story) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          error: {
            code: 'STORY_001',
            message: ERROR_CODES.STORY_001,
          },
        });
      }

      if (story.access_type !== STORY_ACCESS_TYPES.PREMIUM && story.access_type !== STORY_ACCESS_TYPES.FREE) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: 'This story cannot be purchased' },
        });
      }

      if (story.price === 0 && story.access_type === STORY_ACCESS_TYPES.FREE) {
        // Free story - just add to purchases
        const purchase = await PurchaseModel.create({
          userId: req.user.id,
          storyId,
          price: 0,
        });

        return res.status(HTTP_STATUS.OK).json({
          success: true,
          data: {
            purchase,
            message: 'Story added to your library',
          },
        });
      }

      // Check if already purchased
      const existing = await PurchaseModel.findByUserAndStory(req.user.id, storyId);
      if (existing) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: 'STORY_003',
            message: ERROR_CODES.STORY_003,
          },
        });
      }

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

      if (user.gems < story.price) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: 'GEM_001',
            message: ERROR_CODES.GEM_001,
          },
        });
      }

      // Deduct gems
      const updatedUser = await UserModel.updateGems(req.user.id, -story.price);
      if (!updatedUser) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: 'Failed to purchase story' },
        });
      }

      // Record transaction
      await TransactionModel.create({
        userId: req.user.id,
        amount: -story.price,
        reason: `purchase:story:${storyId}`,
        storyId,
        metadata: { title: story.title },
      });

      // Create purchase record
      const purchase = await PurchaseModel.create({
        userId: req.user.id,
        storyId,
        price: story.price,
      });

      // Update last active
      await UserModel.updateLastActive(req.user.id);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          purchase,
          newBalance: updatedUser.gems,
          message: `Successfully purchased "${story.title}"`,
        },
      });
    } catch (error: any) {
      console.error('Purchase story error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getPurchases(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const purchases = await PurchaseModel.findByUser(req.user.id);

      // Get story details for each purchase
      const purchaseDetails = await Promise.all(
        purchases.map(async (purchase) => {
          const story = await StoryModel.findById(purchase.story_id);
          return {
            ...purchase,
            story: story ? {
              id: story.id,
              title: story.title,
              tagline: story.tagline,
              cover_image: story.cover_image,
            } : null,
          };
        })
      );

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { purchases: purchaseDetails },
      });
    } catch (error: any) {
      console.error('Get purchases error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async checkPurchase(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: { message: 'Not authenticated' },
        });
      }

      const storyId = String(req.params.storyId);

      const purchase = await PurchaseModel.findByUserAndStory(req.user.id, storyId);
      const story = await StoryModel.findById(storyId);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          isPurchased: !!purchase,
          price: story?.price || 0,
          accessType: story?.access_type || 'unknown',
        },
      });
    } catch (error: any) {
      console.error('Check purchase error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}