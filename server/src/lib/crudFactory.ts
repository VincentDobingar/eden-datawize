import { Router } from 'express'
import type { ZodType } from 'zod'
import type { Role } from '@prisma/client'
import { asyncHandler } from './asyncHandler.js'
import { validateBody } from '../middleware/validate.js'
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js'
import { writeAudit } from './audit.js'
import { Errors } from './errors.js'

// Minimal shape shared by every Prisma model delegate we point this factory at.
// `any` here is deliberate: Prisma generates a distinct, precisely-typed delegate per
// model, and there is no useful common supertype across them for a generic factory —
// the actual safety net is that every write goes through a Zod `createSchema`/`updateSchema`
// before it ever reaches these methods.
interface Delegate {
  findMany: (args?: any) => Promise<any[]>
  findUnique: (args: any) => Promise<any>
  create: (args: any) => Promise<Record<string, unknown>>
  update: (args: any) => Promise<Record<string, unknown>>
  delete: (args: any) => Promise<unknown>
}

interface CrudOptions {
  model: Delegate
  entityName: string
  createSchema: ZodType
  updateSchema: ZodType
  /** Field used to look up a single record in the URL — defaults to 'id'. */
  idField?: string
  /** Extra where-clause applied to public (unauthenticated) list/read requests, e.g. { status: 'PUBLISHED' }. */
  publicFilter?: Record<string, unknown>
  orderBy?: Record<string, unknown>
  writeRoles: Role[]
}

/**
 * Generates a standard list/read/create/update/delete router for a content-style Prisma model.
 * Public GETs are scoped to `publicFilter` (e.g. published-only); an authenticated admin request
 * (any writeRole) sees everything, which is what the back-office content tables need.
 */
export function buildCrudRouter(opts: CrudOptions): Router {
  const router = Router()
  const idField = opts.idField ?? 'id'

  router.get(
    '/',
    optionalAuth,
    asyncHandler(async (req, res) => {
      const isAdmin = req.user && opts.writeRoles.includes(req.user.role)
      const where = isAdmin ? undefined : opts.publicFilter
      const items = await opts.model.findMany({ where, orderBy: opts.orderBy })
      res.json(items)
    }),
  )

  router.get(
    `/:${idField}`,
    asyncHandler(async (req, res) => {
      const item = await opts.model.findUnique({ where: { [idField]: req.params[idField] } })
      if (!item) throw Errors.notFound(`${opts.entityName} not found.`)
      res.json(item)
    }),
  )

  router.post(
    '/',
    requireAuth,
    requireRole(...opts.writeRoles),
    validateBody(opts.createSchema),
    asyncHandler(async (req, res) => {
      const created = await opts.model.create({ data: req.body })
      const entityId = (created.id ?? created.slug ?? created[idField]) as string | undefined
      await writeAudit({ req, action: 'create', entityType: opts.entityName, entityId, metadata: req.body })
      res.status(201).json(created)
    }),
  )

  router.patch(
    `/:${idField}`,
    requireAuth,
    requireRole(...opts.writeRoles),
    validateBody(opts.updateSchema),
    asyncHandler(async (req, res) => {
      const updated = await opts.model.update({ where: { [idField]: req.params[idField] }, data: req.body })
      await writeAudit({ req, action: 'update', entityType: opts.entityName, entityId: req.params[idField], metadata: req.body })
      res.json(updated)
    }),
  )

  router.delete(
    `/:${idField}`,
    requireAuth,
    requireRole(...opts.writeRoles),
    asyncHandler(async (req, res) => {
      await opts.model.delete({ where: { [idField]: req.params[idField] } })
      await writeAudit({ req, action: 'delete', entityType: opts.entityName, entityId: req.params[idField] })
      res.status(204).send()
    }),
  )

  return router
}
