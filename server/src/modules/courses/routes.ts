import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody, validateQuery } from '../../middleware/validate.js'
import { optionalAuth, requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import * as controller from './controller.js'
import { createCourseSchema, updateCourseSchema, listCoursesQuerySchema, moduleSchema } from './schema.js'

export const coursesRouter = Router()
const writeRoles = [...ADMIN_ROLES, 'COURSE_MANAGER'] as const

coursesRouter.get('/', optionalAuth, validateQuery(listCoursesQuerySchema), asyncHandler(controller.list))
coursesRouter.get('/:slug', optionalAuth, asyncHandler(controller.getBySlug))
coursesRouter.post('/', requireAuth, requireRole(...writeRoles), validateBody(createCourseSchema), asyncHandler(controller.create))
coursesRouter.patch('/:slug', requireAuth, requireRole(...writeRoles), validateBody(updateCourseSchema), asyncHandler(controller.update))
coursesRouter.delete('/:slug', requireAuth, requireRole(...writeRoles), asyncHandler(controller.remove))

coursesRouter.post('/:slug/modules', requireAuth, requireRole(...writeRoles), validateBody(moduleSchema), asyncHandler(controller.addModule))
coursesRouter.patch('/:slug/modules/:moduleId', requireAuth, requireRole(...writeRoles), validateBody(moduleSchema.partial()), asyncHandler(controller.updateModule))
coursesRouter.delete('/:slug/modules/:moduleId', requireAuth, requireRole(...writeRoles), asyncHandler(controller.deleteModule))
