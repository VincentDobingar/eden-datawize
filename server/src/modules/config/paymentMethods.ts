import { z } from 'zod'
import { prisma } from '../../lib/prisma.js'
import { buildCrudRouter } from '../../lib/crudFactory.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

// `credentialsRef` stores only the *name* of an environment variable / secret-manager key
// (e.g. "AIRTEL_MONEY_TD_API_KEY") — never the credential value itself. See .env.example.
const createSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  countryCode: z.string().optional(),
  currency: z.string().optional(),
  environment: z.enum(['test', 'production']).default('test'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING_INTEGRATION']).default('PENDING_INTEGRATION'),
  credentialsRef: z.string().optional(),
})

export const paymentMethodsRouter = buildCrudRouter({
  model: prisma.paymentMethodConfig,
  entityName: 'paymentMethodConfig',
  idField: 'code',
  createSchema,
  updateSchema: createSchema.partial(),
  publicFilter: { status: 'ACTIVE' },
  writeRoles: [...ADMIN_ROLES, 'FINANCE_MANAGER'],
})
