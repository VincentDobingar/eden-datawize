import type { Request, Response } from 'express'
import * as authService from './service.js'
import { Errors } from '../../lib/errors.js'

export async function register(req: Request, res: Response) {
  const tokens = await authService.registerLearner(req.body)
  res.status(201).json(tokens)
}

export async function login(req: Request, res: Response) {
  const tokens = await authService.login(req.body)
  res.json(tokens)
}

export async function refresh(req: Request, res: Response) {
  const tokens = await authService.refreshTokens(req.body.refreshToken)
  res.json(tokens)
}

export async function logout(req: Request, res: Response) {
  await authService.logout(req.body.refreshToken)
  res.status(204).send()
}

export async function forgotPassword(req: Request, res: Response) {
  await authService.requestPasswordReset(req.body.email)
  res.json({ message: 'If an account exists for this email, a reset link has been sent.' })
}

export async function resetPassword(req: Request, res: Response) {
  await authService.resetPassword(req.body.token, req.body.password)
  res.json({ message: 'Password updated successfully.' })
}

export async function verifyEmail(req: Request, res: Response) {
  await authService.confirmEmailVerification(req.body.token)
  res.json({ message: 'Email verified successfully.' })
}

export async function resendVerification(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  await authService.requestEmailVerification(req.user.id)
  res.json({ message: 'If your email is not yet verified, a new link has been sent.' })
}

export async function verifyTwoFactor(req: Request, res: Response) {
  const tokens = await authService.verifyTwoFactorLogin(req.body.challengeToken, req.body.code)
  res.json(tokens)
}

export async function me(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  const profile = await authService.getProfile(req.user.id)
  res.json(profile)
}
