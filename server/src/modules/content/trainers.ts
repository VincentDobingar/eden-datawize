import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

const createSchema = z.object({
  slug: z.string().min(1),
  userId: z.string().uuid().optional(),
  name: z.string().min(1),
  roleFr: z.string().min(1),
  roleEn: z.string().min(1),
  bioFr: z.string().min(1),
  bioEn: z.string().min(1),
  specialties: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  photoUrl: z.string().url().optional(),
  linkedin: z.string().url().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
})

export const trainersRouter = buildCrudRouter({
  model: prisma.trainer,
  entityName: 'trainer',
  idField: 'slug',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'PUBLISHED' },
  writeRoles: ADMIN_ROLES,
})
