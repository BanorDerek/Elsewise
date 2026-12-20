// src/controllers/adController.ts
//
// Rewarded ads.
//   GET  /api/ads/ssv          Google's server-side verification callback (no auth;
//                              the signature proves it came from Google)
//   GET  /api/ads/status       how many paid ads the player has left today
//   POST /api/ads/dev-reward   test ads only, never in production

import crypto from 'crypto';
import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { config } from '../config/environment';
import { Ledger } from '../services/ledger';
import { verifySsv } from '../services/admobSsv';
import { HTTP_STATUS } from '../utils/constants';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class AdController {
  /**
   * Google calls this when a player finishes a rewarded ad. Answer 200 for
   * every genuine callback (even one we don't pay for, like over the daily
   * limit) so Google doesn't keep retrying; refuse only fakes.
   */
  static async ssv(req: Request, res: Response) {
    try {
      const rawQuery = req.originalUrl.split('?')[1] ?? '';
      // Google's "Verify URL" button in the AdMob console sends no query.
      if (!rawQuery) return res.status(HTTP_STATUS.OK).send('ok');

      const result = await verifySsv(rawQuery);
      if (!result.ok) {
        console.warn('[ads] refused SSV callback:', result.reason);
        return res.status(HTTP_STATUS.FORBIDDEN).send(result.reason);
      }
      const r = result.reward;
      if (config.ads.rewardedAdUnits.length && !config.ads.rewardedAdUnits.includes(r.adUnit)) {
        console.warn('[ads] callback for an ad unit that is not ours:', r.adUnit);
        return res.status(HTTP_STATUS.OK).send('ignored');
      }
      if (!UUID.test(r.userId)) return res.status(HTTP_STATUS.OK).send('ignored');

      const credit = await Ledger.creditAdReward({
        userId: r.userId,
        transactionId: r.transactionId,
        amount: config.ads.rewardGems, // our price, not whatever the ad unit says
        dailyLimit: config.ads.dailyLimit,
        adUnit: r.adUnit,
      });
      if (!credit.ok) console.info('[ads] not credited:', credit.reason, r.userId);
      return res.status(HTTP_STATUS.OK).send('ok');
    } catch (error) {
      console.error('[ads] SSV error', error);
      // 500 makes Google retry later, which is what we want if the DB blinked.
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).send('error');
    }
  }

  static async status(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(HTTP_STATUS.UNAUTHORIZED).json({ success: false });
      const watched = await Ledger.adRewardsToday(req.user.id);
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          reward: config.ads.rewardGems,
          dailyLimit: config.ads.dailyLimit,
          watchedToday: watched,
          remainingToday: Math.max(0, config.ads.dailyLimit - watched),
        },
      });
    } catch (error) {
      console.error('[ads] status error', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ success: false });
    }
  }

  /** Test ads never send callbacks, so dev builds ask for their reward here. */
  static async devReward(req: AuthRequest, res: Response) {
    if (!config.ads.devRewards) return res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, error: { message: 'Dev rewards are off' } });
    if (!req.user) return res.status(HTTP_STATUS.UNAUTHORIZED).json({ success: false });
    const credit = await Ledger.creditAdReward({
      userId: req.user.id,
      transactionId: `dev-${crypto.randomUUID()}`,
      amount: config.ads.rewardGems,
      dailyLimit: config.ads.dailyLimit,
      adUnit: 'dev',
    });
    if (!credit.ok) return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: credit.reason } });
    return res.status(HTTP_STATUS.OK).json({ success: true, data: { reward: config.ads.rewardGems, newBalance: credit.balance } });
  }
}
