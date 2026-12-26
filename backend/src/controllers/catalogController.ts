// src/controllers/catalogController.ts
//
//   GET  /api/catalog                    the library: every published story
//   GET  /api/catalog/:id/content        the newest version, if the reader may have it
//   POST /api/catalog/:id/unlock         unlock a paid story with gems
//   POST /api/catalog/purchase           unlock a paid story with a store purchase (or restore one)

import { Response } from 'express';
import Joi from 'joi';
import { pool } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { HTTP_STATUS } from '../utils/constants';
import { listCatalog, storyContentFor } from '../services/catalog';
import { Ledger } from '../services/ledger';
import { PurchaseVerificationError, verifyPurchase } from '../services/storeVerifier';

const ID = /^[a-z0-9-]{1,50}$/;

const purchaseSchema = Joi.object({
  platform: Joi.string().valid('ios', 'android', 'dev').required(),
  productId: Joi.string().max(120).required(),
  /** iOS: StoreKit 2 signed transaction (JWS). Android: purchase token. */
  proof: Joi.string().max(20000).required(),
});

function fail(res: Response, status: number, message: string) {
  return res.status(status).json({ success: false, error: { message } });
}

export class CatalogController {
  static async list(req: AuthRequest, res: Response) {
    try {
      const stories = await listCatalog(req.user?.id);
      res.set('Cache-Control', 'no-store');
      return res.json({ success: true, data: { stories } });
    } catch (e) {
      console.error('Catalog error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Internal server error');
    }
  }

  static async content(req: AuthRequest, res: Response) {
    try {
      const id = String(req.params.id);
      if (!ID.test(id)) return fail(res, HTTP_STATUS.BAD_REQUEST, 'Invalid story id');
      const access = await storyContentFor(id, req.user?.id);
      if (!access.ok) return fail(res, access.status, access.message);
      return res.json({ success: true, data: { version: access.version, story: access.content } });
    } catch (e) {
      console.error('Story content error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Internal server error');
    }
  }

  static async unlockWithGems(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return fail(res, HTTP_STATUS.UNAUTHORIZED, 'Not authenticated');
      const id = String(req.params.id);
      if (!ID.test(id)) return fail(res, HTTP_STATUS.BAD_REQUEST, 'Invalid story id');
      const r = await pool.query(
        `SELECT store_group, gem_price FROM stories
          WHERE id = $1 AND status = 'published' AND (release_at IS NULL OR release_at <= NOW())`,
        [id],
      );
      const story = r.rows[0];
      if (!story) return fail(res, HTTP_STATUS.NOT_FOUND, 'Story not found');
      if (story.store_group !== 'paid') return res.json({ success: true, data: { owned: true, gemsSpent: 0 } });
      if (!story.gem_price || story.gem_price <= 0) return fail(res, HTTP_STATUS.BAD_REQUEST, 'This story can only be bought in the store');
      const result = await Ledger.unlockStoryWithGems(req.user.id, id, story.gem_price);
      if (!result.ok) {
        const message = result.reason === 'insufficient_gems' ? 'Not enough gems' : result.reason;
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message, code: result.reason }, data: { balance: result.balance } });
      }
      return res.json({
        success: true,
        data: { owned: true, gemsSpent: result.duplicate ? 0 : story.gem_price, newBalance: result.balance },
      });
    } catch (e) {
      console.error('Unlock story error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Internal server error');
    }
  }

  static async unlockWithStorePurchase(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return fail(res, HTTP_STATUS.UNAUTHORIZED, 'Not authenticated');
      const { error, value } = purchaseSchema.validate(req.body);
      if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
      // The product decides the story; the app can't name a different one.
      const r = await pool.query(`SELECT id FROM stories WHERE product_id = $1 AND store_group = 'paid'`, [value.productId]);
      const story = r.rows[0];
      if (!story) return fail(res, HTTP_STATUS.NOT_FOUND, 'No story is sold under this product');
      const verified = await verifyPurchase(value.platform, value.productId, value.proof);
      const result = await Ledger.unlockStoryFromStore({
        userId: req.user.id,
        storyId: story.id,
        platform: value.platform,
        storeTransactionId: verified.storeTransactionId,
        productId: verified.productId,
        environment: verified.environment,
        purchaseToken: verified.purchaseToken,
      });
      return res.json({ success: true, data: { storyId: story.id, owned: true, duplicate: result.duplicate } });
    } catch (e) {
      if (e instanceof PurchaseVerificationError) return fail(res, e.status, e.message);
      console.error('Store story purchase error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Internal server error');
    }
  }
}
