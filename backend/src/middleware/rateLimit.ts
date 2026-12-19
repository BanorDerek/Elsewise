// src/middleware/rateLimit.ts
// Fixed-window rate limit, counted separately for each route and caller.
import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { config } from '../config/environment';
import { HTTP_STATUS, ERROR_CODES, CACHE_TTL } from '../utils/constants';
import { AuthRequest } from './auth';

export const rateLimit = (limit: number = config.rateLimit.max, windowSeconds = CACHE_TTL.RATE_LIMIT) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const who = (req as AuthRequest).user?.id ?? req.ip ?? 'unknown';
      const key = `rate_limit:${req.baseUrl}${req.route?.path ?? req.path}:${who}`;
      const count = await redis.hit(key, windowSeconds);
      if (count > limit) {
        res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
          success: false,
          error: { code: 'RATE_001', message: ERROR_CODES.RATE_001 },
        });
        return;
      }
      next();
    } catch (error) {
      // Never lock everyone out because Redis is down.
      console.error('Rate limit error:', error);
      next();
    }
  };
};
