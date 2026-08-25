import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_PORTAL_ROLES } from '../../middleware/auth.js'
import * as controller from './controller.js'
import { verifyTotpSchema } from './schema.js'

export const twoFactorRouter = Router()

twoFactorRouter.use(requireAuth, requireRole(...ADMIN_PORTAL_ROLES))
twoFactorRouter.get('/status', asyncHandler(controller.status))
twoFactorRouter.post('/setup', asyncHandler(controller.setup))
twoFactorRouter.post('/enable', validateBody(verifyTotpSchema), asyncHandler(controller.enable))
twoFactorRouter.post('/disable', validateBody(verifyTotpSchema), asyncHandler(controller.disable))
