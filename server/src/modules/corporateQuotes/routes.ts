import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { publicWriteRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import { createQuoteSchema, updateQuoteSchema } from './schema.js'

export const corporateQuotesRouter = Router()

corporateQuotesRouter.post('/', publicWriteRateLimit, validateBody(createQuoteSchema), asyncHandler(controller.create))
corporateQuotesRouter.get('/', requireAuth, requireRole(...ADMIN_ROLES), asyncHandler(controller.list))
corporateQuotesRouter.get('/:id', requireAuth, requireRole(...ADMIN_ROLES), asyncHandler(controller.get))
corporateQuotesRouter.patch('/:id', requireAuth, requireRole(...ADMIN_ROLES), validateBody(updateQuoteSchema), asyncHandler(controller.update))
