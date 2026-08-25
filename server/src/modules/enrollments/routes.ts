import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody, validateQuery } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { publicWriteRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './controller.js'
import { createEnrollmentSchema, updateEnrollmentSchema, listEnrollmentsQuerySchema } from './schema.js'

export const enrollmentsRouter = Router()
const manageRoles = [...ADMIN_ROLES, 'ENROLLMENT_MANAGER'] as const

enrollmentsRouter.post('/', publicWriteRateLimit, validateBody(createEnrollmentSchema), asyncHandler(controller.create))
enrollmentsRouter.get('/reference/:reference', asyncHandler(controller.getByReference))
enrollmentsRouter.get('/me', requireAuth, asyncHandler(controller.mine))
enrollmentsRouter.get('/', requireAuth, requireRole(...manageRoles), validateQuery(listEnrollmentsQuerySchema), asyncHandler(controller.list))
enrollmentsRouter.get('/:id', requireAuth, requireRole(...manageRoles), asyncHandler(controller.get))
enrollmentsRouter.patch('/:id', requireAuth, requireRole(...manageRoles), validateBody(updateEnrollmentSchema), asyncHandler(controller.update))
