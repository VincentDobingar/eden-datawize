import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  code: z.string().length(3),
  nameFr: z.string().min(1),
  nameEn: z.string().min(1),
  active: z.boolean().default(true),
})

export const currenciesRouter = buildCrudRouter({
  model: prisma.currency,
  entityName: 'currency',
  idField: 'code',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { active: true },
  writeRoles: ADMIN_ROLES,
})
