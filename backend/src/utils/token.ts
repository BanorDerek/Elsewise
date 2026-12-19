// src/utils/token.ts
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/environment';

export interface TokenUser {
  id: string;
  email: string | null;
}

export function signToken(user: TokenUser): string {
  return jwt.sign({ id: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'],
  });
}
