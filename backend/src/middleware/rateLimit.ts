// src/middleware/rateLimit.ts
import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/redis';
import { config } from '../config/environment';
import { HTTP_STATUS, ERROR_CODES, CACHE_TTL } from '../utils/constants';

export const rateLimit = (limit: number = config.rateLimit.max) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const key = `rate_limit:${ip}`;

      const current = await redis.get(key);
      const count = current ? parseInt(current as string, 10) : 0;

      if (count >= limit) {
        return res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
          success: false,
          error: {
            code: 'RATE_001',
            message: ERROR_CODES.RATE_001,
          },
        });
      }

      await redis.incr(key);
      if (!current) {
        await redis.set(key, '1', CACHE_TTL.RATE_LIMIT);
      }

      next();
    } catch (error) {
      // If Redis fails, allow the request
      next();
    }
  };
};