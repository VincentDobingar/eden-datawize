import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  category: z.enum(['general', 'enrollment', 'payment', 'courses', 'certificates', 'corporate']),
  questionFr: z.string().min(1),
  questionEn: z.string().min(1),
  answerFr: z.string().min(1),
  answerEn: z.string().min(1),
  order: z.number().int().default(0),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
})

export const faqRouter = buildCrudRouter({
  model: prisma.faqItem,
  entityName: 'faqItem',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  orderBy: { order: 'asc' },
  writeRoles: [...ADMIN_ROLES, 'CONTENT_EDITOR'],
})
