import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'

export const auditRouter = Router()

auditRouter.get(
  '/',
  requireAuth,
  requireRole(...ADMIN_ROLES),
  asyncHandler(async (req, res) => {
    const entityType = typeof req.query.entityType === 'string' ? req.query.entityType : undefined
    const logs = await prisma.auditLog.findMany({
      where: entityType ? { entityType } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: { user: { select: { firstName: true, lastName: true, email: true } } },
    })
    res.json(logs)
  }),
)
