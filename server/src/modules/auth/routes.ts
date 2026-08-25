import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth } from '../../middleware/auth.js'
import { authRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import {
  registerSchema, loginSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema,
  verifyEmailSchema, verifyTwoFactorSchema,
} from './schema.js'

export const authRouter = Router()

authRouter.post('/register', authRateLimit, validateBody(registerSchema), asyncHandler(controller.register))
authRouter.post('/login', authRateLimit, validateBody(loginSchema), asyncHandler(controller.login))
authRouter.post('/login/verify-2fa', authRateLimit, validateBody(verifyTwoFactorSchema), asyncHandler(controller.verifyTwoFactor))
authRouter.post('/refresh', validateBody(refreshSchema), asyncHandler(controller.refresh))
authRouter.post('/logout', validateBody(refreshSchema), asyncHandler(controller.logout))
authRouter.post('/forgot-password', authRateLimit, validateBody(forgotPasswordSchema), asyncHandler(controller.forgotPassword))
authRouter.post('/reset-password', authRateLimit, validateBody(resetPasswordSchema), asyncHandler(controller.resetPassword))
authRouter.post('/verify-email', authRateLimit, validateBody(verifyEmailSchema), asyncHandler(controller.verifyEmail))
authRouter.post('/resend-verification', authRateLimit, requireAuth, asyncHandler(controller.resendVerification))
authRouter.get('/me', requireAuth, asyncHandler(controller.me))
