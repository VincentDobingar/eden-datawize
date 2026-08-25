import { z } from 'zod'

export const subscribeSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  consent: z.literal(true),
})

export const unsubscribeSchema = z.object({
  email: z.string().email(),
})
