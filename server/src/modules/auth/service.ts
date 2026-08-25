import crypto from 'node:crypto'
import { prisma } from '../../lib/prisma.js'
import { hashPassword, verifyPassword } from '../../lib/password.js'
import {
  hashToken, refreshExpiryDate, signAccessToken, signRefreshToken, verifyRefreshToken,
  signTwoFactorChallengeToken, verifyTwoFactorChallengeToken,
} from '../../lib/jwt.js'
import { verifyTotpCode, hashBackupCode } from '../../lib/totp.js'
import { Errors } from '../../lib/errors.js'
import { sendMail } from '../../lib/mailer.js'
import { passwordResetEmail, emailVerificationEmail } from '../../lib/emailTemplates.js'
import { env } from '../../config/env.js'
import type { z } from 'zod'
import type { registerSchema, loginSchema } from './schema.js'

export async function registerLearner(input: z.infer<typeof registerSchema>) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) throw Errors.conflict('An account with this email already exists.')

  const passwordHash = await hashPassword(input.password)
  const user = await prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
      countryCode: input.countryCode,
      preferredLanguage: input.preferredLanguage,
      role: 'LEARNER',
    },
  })
  const tokens = await issueTokenPair(user.id, user.role)
  // Fire-and-forget: never delay or fail registration because of the verification email.
  sendVerificationEmail(user).catch((err) => console.error('Failed to send verification email:', err))
  return tokens
}

export async function login(input: z.infer<typeof loginSchema>) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user || !user.isActive) throw Errors.unauthorized('Invalid email or password.')

  const valid = await verifyPassword(input.password, user.passwordHash)
  if (!valid) throw Errors.unauthorized('Invalid email or password.')

  if (user.twoFactorEnabled) {
    return { twoFactorRequired: true as const, challengeToken: signTwoFactorChallengeToken({ sub: user.id }) }
  }
  return issueTokenPair(user.id, user.role)
}

export async function verifyTwoFactorLogin(challengeToken: string, code: string) {
  let payload
  try {
    payload = verifyTwoFactorChallengeToken(challengeToken)
  } catch {
    throw Errors.unauthorized('Invalid or expired verification session.')
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user || !user.isActive || !user.twoFactorEnabled) {
    throw Errors.unauthorized('Invalid or expired verification session.')
  }

  const okTotp = user.twoFactorSecret ? verifyTotpCode(user.twoFactorSecret, code) : false
  if (!okTotp) {
    const hashed = hashBackupCode(code)
    const idx = user.twoFactorBackupCodes.indexOf(hashed)
    if (idx === -1) throw Errors.unauthorized('Invalid verification code.')
    const remaining = [...user.twoFactorBackupCodes]
    remaining.splice(idx, 1)
    await prisma.user.update({ where: { id: user.id }, data: { twoFactorBackupCodes: remaining } })
  }

  return issueTokenPair(user.id, user.role)
}

export async function issueTokenPair(userId: string, role: import('@prisma/client').Role) {
  const accessToken = signAccessToken({ sub: userId, role })

  const jti = crypto.randomUUID()
  const refreshToken = signRefreshToken({ sub: userId, jti })
  await prisma.refreshToken.create({
    data: {
      id: jti,
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: refreshExpiryDate(),
    },
  })

  return { accessToken, refreshToken }
}

export async function refreshTokens(refreshToken: string) {
  let payload
  try {
    payload = verifyRefreshToken(refreshToken)
  } catch {
    throw Errors.unauthorized('Invalid or expired refresh token.')
  }

  const stored = await prisma.refreshToken.findUnique({ where: { id: payload.jti } })
  if (!stored || stored.revokedAt || stored.tokenHash !== hashToken(refreshToken) || stored.expiresAt < new Date()) {
    throw Errors.unauthorized('Invalid or expired refresh token.')
  }

  const user = await prisma.user.findUnique({ where: { id: stored.userId } })
  if (!user || !user.isActive) throw Errors.unauthorized('Account no longer active.')

  // Rotate: revoke the used refresh token, issue a new pair.
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } })
  return issueTokenPair(user.id, user.role)
}

export async function logout(refreshToken: string) {
  try {
    const payload = verifyRefreshToken(refreshToken)
    await prisma.refreshToken.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    })
  } catch {
    // token already invalid/expired — logout is idempotent either way
  }
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } })
  // Always behave the same way whether or not the account exists, to avoid leaking which emails are registered.
  if (!user) return

  const rawToken = crypto.randomBytes(32).toString('hex')
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: hashToken(rawToken),
      passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000),
    },
  })

  const lang = user.preferredLanguage === 'en' ? 'en' : 'fr'
  const resetPath = lang === 'en' ? 'en/reset-password' : 'fr/reinitialiser-mot-de-passe'
  const resetUrl = `${env.FRONTEND_URL}/${resetPath}?token=${rawToken}`
  const { subject, html, text } = passwordResetEmail(lang, resetUrl)
  await sendMail({ to: email, subject, html, text })
}

export async function resetPassword(token: string, newPassword: string) {
  const tokenHash = hashToken(token)
  const user = await prisma.user.findFirst({
    where: { passwordResetToken: tokenHash, passwordResetExpires: { gt: new Date() } },
  })
  if (!user) throw Errors.badRequest('This reset link is invalid or has expired.')

  const passwordHash = await hashPassword(newPassword)
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, passwordResetToken: null, passwordResetExpires: null },
  })
  // Revoke all existing sessions on password change.
  await prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } })
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, firstName: true, lastName: true, role: true,
      countryCode: true, preferredLanguage: true, photoUrl: true, createdAt: true,
      emailVerified: true, twoFactorEnabled: true,
    },
  })
  if (!user) throw Errors.notFound('User not found.')
  return user
}

function buildVerifyUrl(lang: 'fr' | 'en', rawToken: string): string {
  const verifyPath = lang === 'en' ? 'en/verify-email' : 'fr/verifier-email'
  return `${env.FRONTEND_URL}/${verifyPath}?token=${rawToken}`
}

export async function sendVerificationEmail(user: { id: string; email: string; preferredLanguage: string }) {
  const rawToken = crypto.randomBytes(32).toString('hex')
  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerificationToken: hashToken(rawToken),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  })

  const lang = user.preferredLanguage === 'en' ? 'en' : 'fr'
  const verifyUrl = buildVerifyUrl(lang, rawToken)
  const { subject, html, text } = emailVerificationEmail(lang, verifyUrl)
  await sendMail({ to: user.email, subject, html, text })
}

export async function requestEmailVerification(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.emailVerified) return
  await sendVerificationEmail(user)
}

export async function confirmEmailVerification(token: string) {
  const tokenHash = hashToken(token)
  const user = await prisma.user.findFirst({
    where: { emailVerificationToken: tokenHash, emailVerificationExpires: { gt: new Date() } },
  })
  if (!user) throw Errors.badRequest('This verification link is invalid or has expired.')

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerificationToken: null, emailVerificationExpires: null },
  })
}
