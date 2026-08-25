import { z } from 'zod'

export const createEnrollmentSchema = z.object({
  courseSlug: z.string().min(1),
  sessionId: z.string().uuid().optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.string().optional(),
  email: z.string().email(),
  countryCode: z.string().min(2),
  phone: z.string().min(3),
  city: z.string().min(1),
  profession: z.string().min(1),
  organization: z.string().optional(),
  sector: z.string().optional(),
  experienceLevel: z.string().optional(),
  goals: z.string().optional(),
  format: z.enum(['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING']),
  language: z.enum(['fr', 'en']),
  participationMode: z.string().min(1),
  billingName: z.string().min(1),
  billingAddress: z.string().min(1),
  paymentMethodId: z.string().optional(),
  acceptTerms: z.literal(true),
  acceptEnrollmentTerms: z.literal(true),
})

export const updateEnrollmentSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'WAITLISTED', 'CANCELLED']).optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'MANUAL']).optional(),
})

export const listEnrollmentsQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'WAITLISTED', 'CANCELLED']).optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'MANUAL']).optional(),
  countryCode: z.string().optional(),
})
