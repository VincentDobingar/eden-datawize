import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  titleFr: z.string().min(1),
  titleEn: z.string().min(1),
  descriptionFr: z.string().min(1),
  descriptionEn: z.string().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  format: z.enum(['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING']),
  registrationUrl: z.string().url().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const eventsRouter = buildCrudRouter({
  model: prisma.eventItem,
  entityName: 'eventItem',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  orderBy: { startDate: 'asc' },
  writeRoles: [...ADMIN_ROLES, 'CONTENT_EDITOR'],
})
