import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { publicWriteRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import { subscribeSchema, unsubscribeSchema } from './schema.js'

export const newsletterRouter = Router()

newsletterRouter.post('/subscribe', publicWriteRateLimit, validateBody(subscribeSchema), asyncHandler(controller.subscribe))
newsletterRouter.post('/unsubscribe', publicWriteRateLimit, validateBody(unsubscribeSchema), asyncHandler(controller.unsubscribe))
newsletterRouter.get('/', requireAuth, requireRole(...ADMIN_ROLES), asyncHandler(controller.list))
