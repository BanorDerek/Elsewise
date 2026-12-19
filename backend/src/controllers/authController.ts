// src/controllers/authController.ts
import { Request, Response } from 'express';
import { signToken } from '../utils/token';
import { UserModel } from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { HTTP_STATUS, ERROR_CODES } from '../utils/constants';
import Joi from 'joi';

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  username: Joi.string().min(3).max(30).optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      // Validate input
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { email, password, username } = value;

      // Check if user exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: 'AUTH_004',
            message: ERROR_CODES.AUTH_004,
          },
        });
      }

      // Check username availability
      if (username) {
        const existingUsername = await UserModel.findByUsername(username);
        if (existingUsername) {
          return res.status(HTTP_STATUS.CONFLICT).json({
            success: false,
            error: { message: 'Username already taken' },
          });
        }
      }

      // Create user
      const user = await UserModel.create({ email, password, username });

      // Generate token
      const token = signToken(user);

      // Remove password hash from response
      const { password_hash, ...userResponse } = user;

      return res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: {
          user: userResponse,
          token,
        },
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  /**
   * Sign in with the app's install id. Creates an account with the starting
   * gems the first time. Lets gems and purchases live on the server without
   * asking the player to make an account.
   */
  static async device(req: Request, res: Response) {
    try {
      const { error, value } = Joi.object({
        deviceId: Joi.string().pattern(/^[A-Za-z0-9-]{16,100}$/).required(),
      }).validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, error: { message: error.details[0].message } });
      }
      const user = await UserModel.findOrCreateByDevice(value.deviceId);
      const token = signToken(user);
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { token, user: { id: user.id, gems: user.gems } },
      });
    } catch (error) {
      console.error('Device sign-in error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ success: false, error: { message: 'Internal server error' } });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      // Validate input
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: { message: error.details[0].message },
        });
      }

      const { email, password } = value;

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: 'AUTH_001',
            message: ERROR_CODES.AUTH_001,
          },
        });
      }

      // Verify password
      const isValid = await UserModel.comparePassword(user, password);
      if (!isValid) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: 'AUTH_001',
            message: ERROR_CODES.AUTH_001,
          },
        });
      }

      // Update last active
      await UserModel.updateLastActive(user.id);

      // Generate token
      const token = signToken(user);

      // Remove password hash from response
      const { password_hash, ...userResponse } = user;

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: {
          user: userResponse,
          token,
        },
      });
    } catch (error: any) {
      console.error('Login error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async getMe(req: AuthRequest, res: Response) {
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

      const { password_hash, ...userResponse } = user;

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { user: userResponse },
      });
    } catch (error: any) {
      console.error('Get me error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }

  static async logout(_req: AuthRequest, res: Response) {
    // JWT is stateless, so we just respond with success
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logged out successfully',
    });
  }

  static async refresh(req: AuthRequest, res: Response) {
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

      const token = signToken(user);

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        data: { token },
      });
    } catch (error: any) {
      console.error('Refresh error:', error);
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: { message: 'Internal server error' },
      });
    }
  }
}