import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  slug: z.string().min(1),
  titleFr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryFr: z.string().min(1),
  summaryEn: z.string().min(1),
  contentFr: z.string().min(1),
  contentEn: z.string().min(1),
  author: z.string().min(1),
  publishedAt: z.coerce.date().optional(),
  readTimeMinutes: z.number().int().positive(),
  tags: z.array(z.string()).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const blogRouter = buildCrudRouter({
  model: prisma.blogPost,
  entityName: 'blogPost',
  idField: 'slug',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  orderBy: { publishedAt: 'desc' },
  writeRoles: [...ADMIN_ROLES, 'CONTENT_EDITOR'],
})
