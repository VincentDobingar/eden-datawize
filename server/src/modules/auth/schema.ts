import { z } from 'zod'

export const registerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(10),
  countryCode: z.string().optional(),
  preferredLanguage: z.enum(['fr', 'en']).default('fr'),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(10),
})

export const verifyEmailSchema = z.object({
  token: z.string().min(1),
})

export const verifyTwoFactorSchema = z.object({
  challengeToken: z.string().min(1),
  code: z.string().min(6).max(9),
})
