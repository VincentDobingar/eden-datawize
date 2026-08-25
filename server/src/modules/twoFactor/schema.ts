import { z } from 'zod'

export const verifyTotpSchema = z.object({
  code: z.string().min(6).max(9),
})
