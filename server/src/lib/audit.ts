import type { Request } from 'express'
import type { Prisma } from '@prisma/client'
import { prisma } from './prisma.js'

interface AuditInput {
  req: Request
  action: string
  entityType: string
  entityId?: string
  metadata?: Record<string, unknown>
}

/** Fire-and-forget audit trail for sensitive admin actions (create/update/delete). */
export async function writeAudit({ req, action, entityType, entityId, metadata }: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action,
        entityType,
        entityId,
        metadata: (metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        ip: req.ip,
      },
    })
  } catch (err) {
    console.error('Failed to write audit log:', err)
  }
}
