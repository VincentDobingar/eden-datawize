import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { publicWriteRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import { initiatePaymentSchema, webhookSchema, simulateSchema } from './schema.js'

export const paymentsRouter = Router()

paymentsRouter.post('/initiate', publicWriteRateLimit, validateBody(initiatePaymentSchema), asyncHandler(controller.initiate))
paymentsRouter.post('/webhook/:provider', validateBody(webhookSchema), asyncHandler(controller.webhook))
paymentsRouter.post(
  '/simulate',
  requireAuth,
  requireRole(...ADMIN_ROLES, 'FINANCE_MANAGER'),
  validateBody(simulateSchema),
  asyncHandler(controller.simulate),
)
