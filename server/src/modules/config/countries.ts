import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  code: z.string().length(2),
  nameFr: z.string().min(1),
  nameEn: z.string().min(1),
  dialCode: z.string().min(1),
  currency: z.string().min(1),
  timezone: z.string().optional(),
  priority: z.boolean().default(false),
  active: z.boolean().default(true),
})

export const countriesRouter = buildCrudRouter({
  model: prisma.country,
  entityName: 'country',
  idField: 'code',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { active: true },
  orderBy: { nameFr: 'asc' },
  writeRoles: ADMIN_ROLES,
})
