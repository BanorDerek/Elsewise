// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment';
import { query } from '../config/database';
import { HTTP_STATUS, ERROR_CODES } from '../utils/constants';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string | null;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: 'AUTH_003',
          message: ERROR_CODES.AUTH_003,
        },
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: 'AUTH_003',
          message: ERROR_CODES.AUTH_003,
        },
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret) as {
      id: string;
      email: string | null;
    };

    // A token outlives a deleted account; refuse it once the account is gone.
    const alive = await query('SELECT 1 FROM users WHERE id = $1 AND is_active = TRUE', [decoded.id]);
    if (!alive.rows[0]) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: { code: 'AUTH_003', message: ERROR_CODES.AUTH_003 },
      });
    }

    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: 'AUTH_002',
          message: ERROR_CODES.AUTH_002,
        },
      });
    }

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: 'AUTH_003',
        message: ERROR_CODES.AUTH_003,
      },
    });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, config.jwt.secret) as {
          id: string;
          email: string | null;
        };
        req.user = decoded;
      }
    }
    next();
  } catch {
    next();
  }
};