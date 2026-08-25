import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody, validateQuery } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import * as controller from './controller.js'
import { createSessionSchema, updateSessionSchema, listSessionsQuerySchema } from './schema.js'

export const sessionsRouter = Router()
const writeRoles = [...ADMIN_ROLES, 'COURSE_MANAGER'] as const

sessionsRouter.get('/', validateQuery(listSessionsQuerySchema), asyncHandler(controller.list))
sessionsRouter.get('/:id', asyncHandler(controller.get))
sessionsRouter.post('/', requireAuth, requireRole(...writeRoles), validateBody(createSessionSchema), asyncHandler(controller.create))
sessionsRouter.patch('/:id', requireAuth, requireRole(...writeRoles), validateBody(updateSessionSchema), asyncHandler(controller.update))
sessionsRouter.delete('/:id', requireAuth, requireRole(...writeRoles), asyncHandler(controller.remove))
