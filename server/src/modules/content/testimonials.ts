import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  authorName: z.string().min(1),
  authorRoleFr: z.string().min(1),
  authorRoleEn: z.string().min(1),
  quoteFr: z.string().min(1),
  quoteEn: z.string().min(1),
  countryCode: z.string().min(2),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const testimonialsRouter = buildCrudRouter({
  model: prisma.testimonial,
  entityName: 'testimonial',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  orderBy: { createdAt: 'desc' },
  writeRoles: ADMIN_ROLES,
})
