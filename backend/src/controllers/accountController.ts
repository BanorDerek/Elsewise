// src/controllers/accountController.ts
import { Request, Response } from 'express';
import Joi from 'joi';
import { AuthRequest } from '../middleware/auth';
import { signToken } from '../utils/token';
import { HTTP_STATUS } from '../utils/constants';
import { IdentityError, verifyIdentity } from '../services/identity';
import {
  accountForDevice,
  accountSummary,
  deleteAccount,
  getCloudSave,
  link,
  MAX_SAVE_BYTES,
  putCloudSave,
  signIn,
} from '../services/accounts';

const fail = (res: Response, status: number, message: string, code?: string) =>
  res.status(status).json({ success: false, error: { message, ...(code ? { code } : {}) } });

const deviceIdSchema = Joi.string().pattern(/^[A-Za-z0-9-]{16,100}$/);

const credentialSchema = Joi.object({
  provider: Joi.string().valid('apple', 'google', 'gamecenter', 'dev').required(),
  credential: Joi.object().unknown(true).required(),
});

function internal(res: Response, where: string, e: unknown) {
  console.error(`${where} error:`, e);
  return fail(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'Internal server error');
}

export class AccountController {
  /** Guest sign-in with the app's install id. */
  static async device(req: Request, res: Response) {
    const { error, value } = Joi.object({ deviceId: deviceIdSchema.required() }).validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    try {
      const user = await accountForDevice(value.deviceId);
      return res.json({ success: true, data: { token: signToken(user), user: { id: user.id, gems: user.gems } } });
    } catch (e) {
      return internal(res, 'Device sign-in', e);
    }
  }

  static async me(req: AuthRequest, res: Response) {
    try {
      const account = await accountSummary(req.user!.id);
      if (!account) return fail(res, HTTP_STATUS.NOT_FOUND, 'Account not found');
      return res.json({ success: true, data: { account } });
    } catch (e) {
      return internal(res, 'Account', e);
    }
  }

  /**
   * Link Apple / Google / Game Center to the signed-in (guest) account.
   * If it already belongs to another player, answers 409 with that player's
   * summary so the app can offer to load it instead.
   */
  static async link(req: AuthRequest, res: Response) {
    const { error, value } = credentialSchema.validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    try {
      const identity = await verifyIdentity(value.provider, value.credential);
      const result = await link(req.user!.id, identity);
      if (result.status === 'in_use') {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: { code: 'identity_in_use', message: 'This account is already used by another player' },
          data: { other: result.other },
        });
      }
      return res.json({ success: true, data: { status: result.status, account: result.account } });
    } catch (e) {
      if (e instanceof IdentityError) return fail(res, HTTP_STATUS.UNAUTHORIZED, e.message, 'sign_in_failed');
      return internal(res, 'Link', e);
    }
  }

  /** Switch this device to the player that owns the identity (new phone, or loading an existing account). */
  static async signIn(req: Request, res: Response) {
    const { error, value } = credentialSchema.keys({ deviceId: deviceIdSchema.required() }).validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    try {
      const identity = await verifyIdentity(value.provider, value.credential);
      const user = await signIn(identity, value.deviceId);
      if (!user) return fail(res, HTTP_STATUS.NOT_FOUND, 'No player uses this account yet', 'no_account');
      const account = await accountSummary(user.id);
      return res.json({ success: true, data: { token: signToken(user), account } });
    } catch (e) {
      if (e instanceof IdentityError) return fail(res, HTTP_STATUS.UNAUTHORIZED, e.message, 'sign_in_failed');
      return internal(res, 'Sign-in', e);
    }
  }

  /** Permanently deletes the player's account and data (App Store and Google Play require this in the app). */
  static async remove(req: AuthRequest, res: Response) {
    const { error } = Joi.object({ confirm: Joi.valid('DELETE').required() }).validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, 'Send {"confirm":"DELETE"} to delete the account');
    try {
      await deleteAccount(req.user!.id);
      return res.json({ success: true, data: { deleted: true } });
    } catch (e) {
      return internal(res, 'Delete account', e);
    }
  }

  static async getSave(req: AuthRequest, res: Response) {
    try {
      const save = await getCloudSave(req.user!.id);
      return res.json({ success: true, data: { save } });
    } catch (e) {
      return internal(res, 'Get save', e);
    }
  }

  static async putSave(req: AuthRequest, res: Response) {
    const { error, value } = Joi.object({
      data: Joi.object().unknown(true).required(),
      deviceId: deviceIdSchema.optional(),
    }).validate(req.body);
    if (error) return fail(res, HTTP_STATUS.BAD_REQUEST, error.details[0].message);
    try {
      const r = await putCloudSave(req.user!.id, value.data, value.deviceId ?? null);
      if (!r.ok) return fail(res, 413, `Save is too big (${r.size} bytes, limit ${MAX_SAVE_BYTES})`);
      return res.json({ success: true, data: { savedAt: r.savedAt } });
    } catch (e) {
      return internal(res, 'Put save', e);
    }
  }
}
