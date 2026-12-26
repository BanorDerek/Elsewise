// src/services/identity.ts
//
// Checks that a sign-in really came from Apple, Google or Game Center, and
// returns who it is. Nothing the app says about the player is trusted: every
// credential is verified against the provider's published keys.

import { createPublicKey, createVerify, X509Certificate, KeyObject, JsonWebKeyInput } from 'crypto';

type JsonWebKey = JsonWebKeyInput['key'];
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment';

export type Provider = 'apple' | 'google' | 'gamecenter' | 'dev';

export interface VerifiedIdentity {
  provider: Provider;
  /** The provider's stable id for this person (never changes). */
  subject: string;
  email?: string;
  /** Apple only: a one-time code that can be swapped for a revocable token. */
  authorizationCode?: string;
}

export class IdentityError extends Error {}

// ── provider keys (cached) ───────────────────────────────────────────────────

const keyCache = new Map<string, { at: number; keys: Map<string, KeyObject> }>();
const KEY_TTL = 6 * 60 * 60 * 1000;

async function jwks(url: string, kid: string): Promise<KeyObject> {
  let cached = keyCache.get(url);
  if (!cached || Date.now() - cached.at > KEY_TTL || !cached.keys.has(kid)) {
    const res = await fetch(url);
    if (!res.ok) throw new IdentityError(`Could not fetch keys from ${url}`);
    const body = (await res.json()) as { keys: (JsonWebKey & { kid: string })[] };
    const keys = new Map<string, KeyObject>();
    for (const k of body.keys) keys.set(k.kid, createPublicKey({ key: k, format: 'jwk' }));
    cached = { at: Date.now(), keys };
    keyCache.set(url, cached);
  }
  const key = cached.keys.get(kid);
  if (!key) throw new IdentityError('Unknown signing key');
  return key;
}

async function verifyJwt(
  token: string,
  opts: { keysUrl: string; issuers: string[]; audiences: string[] },
): Promise<jwt.JwtPayload> {
  if (!opts.audiences.length) throw new IdentityError('This sign-in method is not set up on the server');
  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || typeof decoded.payload === 'string' || !decoded.header.kid) {
    throw new IdentityError('Malformed sign-in token');
  }
  const key = await jwks(opts.keysUrl, decoded.header.kid);
  try {
    return jwt.verify(token, key, {
      algorithms: ['RS256'],
      issuer: opts.issuers as [string, ...string[]],
      audience: opts.audiences as [string, ...string[]],
    }) as jwt.JwtPayload;
  } catch (e) {
    throw new IdentityError(`Sign-in token rejected: ${(e as Error).message}`);
  }
}

// ── Apple ────────────────────────────────────────────────────────────────────

async function verifyApple(c: { identityToken?: string; authorizationCode?: string }): Promise<VerifiedIdentity> {
  if (!c.identityToken) throw new IdentityError('Missing identityToken');
  const p = await verifyJwt(c.identityToken, {
    keysUrl: 'https://appleid.apple.com/auth/keys',
    issuers: ['https://appleid.apple.com'],
    audiences: config.signIn.apple.audiences,
  });
  if (!p.sub) throw new IdentityError('Apple token has no subject');
  return {
    provider: 'apple',
    subject: p.sub,
    email: typeof p.email === 'string' ? p.email : undefined,
    authorizationCode: c.authorizationCode,
  };
}

// ── Google ───────────────────────────────────────────────────────────────────

async function verifyGoogle(c: { idToken?: string }): Promise<VerifiedIdentity> {
  if (!c.idToken) throw new IdentityError('Missing idToken');
  const p = await verifyJwt(c.idToken, {
    keysUrl: 'https://www.googleapis.com/oauth2/v3/certs',
    issuers: ['https://accounts.google.com', 'accounts.google.com'],
    audiences: config.signIn.google.clientIds,
  });
  if (!p.sub) throw new IdentityError('Google token has no subject');
  return { provider: 'google', subject: p.sub, email: typeof p.email === 'string' ? p.email : undefined };
}

// ── Game Center ──────────────────────────────────────────────────────────────
//
// The app asks Game Center for a signature over (player id, bundle id,
// timestamp, salt). Apple signs it with a certificate published on an
// apple.com address; we fetch that certificate and check the signature.

const certCache = new Map<string, X509Certificate>();

async function gameCenterCert(url: string): Promise<X509Certificate> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new IdentityError('Bad publicKeyUrl');
  }
  if (u.protocol !== 'https:' || !(u.hostname === 'apple.com' || u.hostname.endsWith('.apple.com'))) {
    throw new IdentityError('publicKeyUrl must be an https apple.com address');
  }
  const cached = certCache.get(url);
  if (cached) return cached;
  const res = await fetch(url);
  if (!res.ok) throw new IdentityError('Could not fetch the Game Center certificate');
  const cert = new X509Certificate(Buffer.from(await res.arrayBuffer()));
  certCache.set(url, cert);
  return cert;
}

async function verifyGameCenter(c: {
  publicKeyUrl?: string;
  signature?: string;
  salt?: string;
  timestamp?: number | string;
  teamPlayerId?: string;
  bundleId?: string;
}): Promise<VerifiedIdentity> {
  const { publicKeyUrl, signature, salt, timestamp, teamPlayerId, bundleId } = c;
  if (!publicKeyUrl || !signature || !salt || timestamp === undefined || !teamPlayerId || !bundleId) {
    throw new IdentityError('Missing Game Center fields');
  }
  if (bundleId !== config.iap.apple.bundleId) throw new IdentityError('Wrong app');
  const ts = BigInt(timestamp);
  if (Math.abs(Date.now() - Number(ts)) > 60 * 60 * 1000) throw new IdentityError('Game Center signature is too old');
  const cert = await gameCenterCert(publicKeyUrl);
  const now = new Date();
  if (now < new Date(cert.validFrom) || now > new Date(cert.validTo)) throw new IdentityError('Certificate expired');

  const tsBytes = Buffer.alloc(8);
  tsBytes.writeBigUInt64BE(ts);
  const payload = Buffer.concat([
    Buffer.from(teamPlayerId, 'utf8'),
    Buffer.from(bundleId, 'utf8'),
    tsBytes,
    Buffer.from(salt, 'base64'),
  ]);
  const ok = createVerify('RSA-SHA256').update(payload).verify(cert.publicKey, Buffer.from(signature, 'base64'));
  if (!ok) throw new IdentityError('Game Center signature does not match');
  return { provider: 'gamecenter', subject: teamPlayerId };
}

// ── entry point ──────────────────────────────────────────────────────────────

export async function verifyIdentity(provider: string, credential: Record<string, unknown>): Promise<VerifiedIdentity> {
  switch (provider) {
    case 'apple':
      return verifyApple(credential as never);
    case 'google':
      return verifyGoogle(credential as never);
    case 'gamecenter':
      return verifyGameCenter(credential as never);
    case 'dev':
      // Local testing only: { subject } is taken at its word.
      if (!config.signIn.devProvider) throw new IdentityError('Unknown sign-in method');
      if (typeof credential.subject !== 'string' || !credential.subject) throw new IdentityError('Missing subject');
      return { provider: 'dev', subject: credential.subject };
    default:
      throw new IdentityError('Unknown sign-in method');
  }
}

// ── Sign in with Apple: token for revoking on account deletion ───────────────
//
// Apple requires apps that offer Sign in with Apple to revoke the user's
// tokens when they delete their account. That needs a key from your Apple
// developer account (APPLE_SIGNIN_KEY_*). Without one, linking still works;
// only the revoke step is skipped.

function appleClientSecret(clientId: string): string | null {
  const { teamId, keyId, keyFile } = config.signIn.apple;
  if (!teamId || !keyId || !keyFile || !fs.existsSync(keyFile)) return null;
  return jwt.sign({}, fs.readFileSync(keyFile, 'utf8'), {
    algorithm: 'ES256',
    keyid: keyId,
    issuer: teamId,
    subject: clientId,
    audience: 'https://appleid.apple.com',
    expiresIn: '5m',
  });
}

/** Swaps the one-time authorization code for a refresh token we can revoke later. */
export async function appleRefreshToken(authorizationCode: string): Promise<string | null> {
  const clientId = config.iap.apple.bundleId;
  const secret = appleClientSecret(clientId);
  if (!secret) return null;
  try {
    const res = await fetch('https://appleid.apple.com/auth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: secret,
        code: authorizationCode,
        grant_type: 'authorization_code',
      }),
    });
    const body = (await res.json()) as { refresh_token?: string };
    return body.refresh_token ?? null;
  } catch (e) {
    console.warn('[identity] Apple token exchange failed', e);
    return null;
  }
}

export async function appleRevoke(refreshToken: string): Promise<void> {
  const clientId = config.iap.apple.bundleId;
  const secret = appleClientSecret(clientId);
  if (!secret) return;
  try {
    await fetch('https://appleid.apple.com/auth/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: secret,
        token: refreshToken,
        token_type_hint: 'refresh_token',
      }),
    });
  } catch (e) {
    console.warn('[identity] Apple revoke failed', e);
  }
}
