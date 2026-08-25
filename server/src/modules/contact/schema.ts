import { z } from 'zod'

export const createContactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  countryCode: z.string().min(2),
  phone: z.string().optional(),
  requestType: z.string().min(1),
  subject: z.string().min(1),
  message: z.string().min(10),
  consent: z.literal(true),
})

export const updateContactSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'RESOLVED']),
})
