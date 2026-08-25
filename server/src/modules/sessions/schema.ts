import { z } from 'zod'

export const createSessionSchema = z.object({
  courseId: z.string().uuid(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  timezone: z.string().min(1),
  countryCode: z.string().optional(),
  city: z.string().optional(),
  format: z.enum(['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING']),
  language: z.enum(['fr', 'en']),
  seatsTotal: z.number().int().positive().optional(),
  seatsAvailable: z.number().int().nonnegative().optional(),
  status: z.enum(['OPEN_ENROLLMENT', 'COMING_SOON', 'FULL', 'WAITLIST', 'ON_DEMAND', 'ARCHIVED']).default('OPEN_ENROLLMENT'),
  trainerId: z.string().uuid().optional(),
  priceAmount: z.number().positive().optional(),
  priceCurrency: z.enum(['XAF', 'RWF', 'USD', 'EUR']).optional(),
})

export const updateSessionSchema = createSessionSchema.partial()

export const listSessionsQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
  countryCode: z.string().optional(),
  language: z.enum(['fr', 'en']).optional(),
  format: z.enum(['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING']).optional(),
  status: z.enum(['OPEN_ENROLLMENT', 'COMING_SOON', 'FULL', 'WAITLIST', 'ON_DEMAND', 'ARCHIVED']).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
})
