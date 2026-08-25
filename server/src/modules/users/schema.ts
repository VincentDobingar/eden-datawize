import { z } from 'zod'

export const roleEnum = z.enum([
  'SUPER_ADMIN', 'ADMIN', 'COURSE_MANAGER', 'ENROLLMENT_MANAGER',
  'FINANCE_MANAGER', 'TRAINER', 'CONTENT_EDITOR', 'SUPPORT', 'LEARNER',
])

export const updateUserRoleSchema = z.object({ role: roleEnum })
export const updateUserStatusSchema = z.object({ isActive: z.boolean() })

export const createStaffUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(10),
  role: roleEnum,
  countryCode: z.string().optional(),
  preferredLanguage: z.enum(['fr', 'en']).default('fr'),
})
