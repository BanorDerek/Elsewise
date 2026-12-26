// src/controllers/shopController.ts
//
// Public endpoints for the gem shop website. No sign-in: the buyer only
// knows the Player ID. Gems are added only after Paystack confirms payment.

import { Request, Response } from 'express';
import Joi from 'joi';
import { HTTP_STATUS } from '../utils/constants';
import { lookupPlayer, settleOrder, shopPacks, ShopError, startCheckout } from '../services/shop';
import { PaystackError, webhookSignatureValid } from '../services/paystack';

const fail = (res: Response, status: number, message: string, code?: string) =>
  res.status(status).json({ success: false, error: { message, ...(code ? { code } : {}) } });

export class ShopController {
  static packs(_req: Request, res: Response) {
    try {
      const { currency, packs } = shopPacks();
      return res.json({ success: true, data: { currency, packs } });
    } catch (e) {
      console.error('Shop packs error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'The shop is not available right now');
    }
  }

  static async player(req: Request, res: Response) {
    try {
      const player = await lookupPlayer(String(req.params.playerId ?? ''));
      if (!player) return fail(res, HTTP_STATUS.NOT_FOUND, 'No player has that Player ID', 'no_player');
      return res.json({ success: true, data: { player } });
    } catch (e) {
      console.error('Shop lookup error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Something went wrong');
    }
  }

  static async checkout(req: Request, res: Response) {
    const { error, value } = Joi.object({
      playerId: Joi.string().max(20).required(),
      packId: Joi.string().max(40).required(),
      email: Joi.string().email().max(255).required(),
    }).validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    try {
      const r = await startCheckout(value);
      return res.json({ success: true, data: r });
    } catch (e) {
      if (e instanceof ShopError) return fail(res, e.status, e.message, e.code);
      if (e instanceof PaystackError) {
        console.error('Paystack checkout error:', e.message);
        return fail(res, 502, 'Payment could not be started. Please try again.', 'payment_unavailable');
      }
      console.error('Checkout error:', e);
      return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Something went wrong');
    }
  }

  /** The page asks this when the buyer comes back from Paystack. */
  static async order(req: Request, res: Response) {
    const reference = String(req.params.reference ?? '');
    if (!/^EW-[0-9a-f-]{36}$/.test(reference)) return fail(res, HTTP_STATUS.BAD_REQUEST, 'Bad reference');
    try {
      const order = await settleOrder(reference);
      if (!order) return fail(res, HTTP_STATUS.NOT_FOUND, 'Order not found');
      return res.json({ success: true, data: { order } });
    } catch (e) {
      console.error('Order status error:', e);
      return fail(res, 502, 'Could not check the payment yet. Please refresh in a moment.');
    }
  }

  /** Paystack → us. Signed with the secret key; anything unsigned is ignored. */
  static async webhook(req: Request, res: Response) {
    const raw = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!webhookSignatureValid(raw, req.header('x-paystack-signature') ?? undefined)) {
      return res.sendStatus(401);
    }
    const event = req.body as { event?: string; data?: { reference?: string } };
    const reference = event?.data?.reference;
    if (event?.event === 'charge.success' && reference && reference.startsWith('EW-')) {
      try {
        // Re-checked with Paystack inside settleOrder; the webhook body alone is never trusted.
        await settleOrder(reference);
      } catch (e) {
        console.error('Paystack webhook error:', e);
        return res.sendStatus(500); // Paystack retries
      }
    }
    return res.sendStatus(200);
  }
}
