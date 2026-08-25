import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  slug: z.string().min(1),
  category: z.enum(['article', 'tutorial', 'guide', 'template', 'study', 'webinar']),
  titleFr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryFr: z.string().min(1),
  summaryEn: z.string().min(1),
  contentFr: z.string().min(1),
  contentEn: z.string().min(1),
  publishedAt: z.coerce.date().optional(),
  readTimeMinutes: z.number().int().positive(),
  downloadUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const resourcesRouter = buildCrudRouter({
  model: prisma.resource,
  entityName: 'resource',
  idField: 'slug',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  orderBy: { publishedAt: 'desc' },
  writeRoles: [...ADMIN_ROLES, 'CONTENT_EDITOR'],
})
