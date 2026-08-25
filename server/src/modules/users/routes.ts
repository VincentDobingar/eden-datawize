import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { validateBody } from '../../middleware/validate.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import * as controller from './controller.js'
import { createStaffUserSchema, updateUserRoleSchema, updateUserStatusSchema } from './schema.js'

export const usersRouter = Router()

usersRouter.use(requireAuth, requireRole(...ADMIN_ROLES))
usersRouter.get('/', asyncHandler(controller.list))
usersRouter.get('/:id', asyncHandler(controller.get))
usersRouter.post('/', validateBody(createStaffUserSchema), asyncHandler(controller.createStaff))
usersRouter.patch('/:id/role', requireRole('SUPER_ADMIN'), validateBody(updateUserRoleSchema), asyncHandler(controller.updateRole))
usersRouter.patch('/:id/status', validateBody(updateUserStatusSchema), asyncHandler(controller.updateStatus))
