import { z } from 'zod'

export const createQuoteSchema = z.object({
  organizationName: z.string().min(1),
  countryCode: z.string().min(2),
  city: z.string().min(1),
  sector: z.string().min(1),
  contactName: z.string().min(1),
  position: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(3),
  need: z.string().min(10),
  participants: z.coerce.number().int().positive(),
  skillsNeeded: z.string().optional(),
  format: z.string().min(1),
  language: z.string().min(1),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  attachmentUrl: z.string().url().optional(),
  comments: z.string().optional(),
})

export const updateQuoteSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'QUOTED', 'WON', 'LOST']),
})
