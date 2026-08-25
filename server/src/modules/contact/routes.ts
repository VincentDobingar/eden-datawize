import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { publicWriteRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import { createContactSchema, updateContactSchema } from './schema.js'

export const contactRouter = Router()
const manageRoles = [...ADMIN_ROLES, 'SUPPORT'] as const

contactRouter.post('/', publicWriteRateLimit, validateBody(createContactSchema), asyncHandler(controller.create))
contactRouter.get('/', requireAuth, requireRole(...manageRoles), asyncHandler(controller.list))
contactRouter.get('/:id', requireAuth, requireRole(...manageRoles), asyncHandler(controller.get))
contactRouter.patch('/:id', requireAuth, requireRole(...manageRoles), validateBody(updateContactSchema), asyncHandler(controller.update))
