import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { env } from '../config/env.js'
import type { Role } from '@prisma/client'

export interface AccessTokenPayload {
  sub: string
  role: Role
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] })
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload
}

export interface RefreshTokenPayload {
  sub: string
  jti: string
}

export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] })
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload
}

export interface TwoFactorChallengeTokenPayload {
  sub: string
}

/**
 * Signed with its own secret (never JWT_ACCESS_SECRET) and carries no `role` claim on purpose:
 * requireAuth trusts anything that verifies against the access secret and just reads payload.role,
 * so a challenge token issued between "password OK" and "2FA code OK" must be unable to pass as an
 * access token anywhere in the app for its 5-minute lifetime.
 */
export function signTwoFactorChallengeToken(payload: TwoFactorChallengeTokenPayload): string {
  return jwt.sign(payload, env.JWT_2FA_CHALLENGE_SECRET, { expiresIn: '5m' })
}

export function verifyTwoFactorChallengeToken(token: string): TwoFactorChallengeTokenPayload {
  return jwt.verify(token, env.JWT_2FA_CHALLENGE_SECRET) as TwoFactorChallengeTokenPayload
}

/** Refresh tokens are opaque JWTs at rest — we store only their SHA-256 hash, never the raw value. */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function refreshExpiryDate(): Date {
  const match = /^(\d+)([smhd])$/.exec(env.JWT_REFRESH_EXPIRES_IN)
  const amount = match ? Number(match[1]) : 30
  const unit = match ? match[2] : 'd'
  const multiplier = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit] ?? 86_400_000
  return new Date(Date.now() + amount * multiplier)
}
