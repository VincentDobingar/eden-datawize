import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  name: z.string().min(1),
  logoUrl: z.string().min(1),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const partnersRouter = buildCrudRouter({
  model: prisma.partner,
  entityName: 'partner',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  writeRoles: ADMIN_ROLES,
})
