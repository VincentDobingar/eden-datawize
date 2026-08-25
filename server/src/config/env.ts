import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  API_BASE_PATH: z.string().default('/api/v1'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  JWT_2FA_CHALLENGE_SECRET: z.string().min(16, 'JWT_2FA_CHALLENGE_SECRET must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@eden-datawize.com'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('ChangeMe123!'),

  FRONTEND_URL: z.string().default('http://localhost:5173'),

  // SMTP is optional in dev: when SMTP_HOST is unset, the mailer logs emails instead of sending them.
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.coerce.boolean().default(false),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().default('Eden Datawize <no-reply@eden-datawize.com>'),

  // Payment providers — all optional. Each provider's own adapter throws a clear config error
  // if it's called before its vars are set. See server/src/lib/paymentProviders/registry.ts.
  PAYPAL_CLIENT_ID: z.string().optional(),
  PAYPAL_CLIENT_SECRET: z.string().optional(),
  PAYPAL_ENVIRONMENT: z.enum(['sandbox', 'live']).default('sandbox'),
  PAYPAL_WEBHOOK_ID: z.string().optional(),

  PAYPACK_CLIENT_ID: z.string().optional(),
  PAYPACK_CLIENT_SECRET: z.string().optional(),
  PAYPACK_WEBHOOK_SECRET: z.string().optional(),

  GIMACPAY_API_BASE_URL: z.string().optional(),
  GIMACPAY_API_KEY: z.string().optional(),
  GIMACPAY_API_SECRET: z.string().optional(),

  // MTN MoMo Collections API (momodeveloper.mtn.com) — one subscription per country, each with its
  // own subscription key + provisioned API user/API key.
  MTN_MOMO_CM_SUBSCRIPTION_KEY: z.string().optional(),
  MTN_MOMO_CM_API_USER: z.string().optional(),
  MTN_MOMO_CM_API_KEY: z.string().optional(),
  MTN_MOMO_CM_BASE_URL: z.string().optional(),
  MTN_MOMO_CM_TARGET_ENVIRONMENT: z.string().default('sandbox'),

  MTN_MOMO_RW_SUBSCRIPTION_KEY: z.string().optional(),
  MTN_MOMO_RW_API_USER: z.string().optional(),
  MTN_MOMO_RW_API_KEY: z.string().optional(),
  MTN_MOMO_RW_BASE_URL: z.string().optional(),
  MTN_MOMO_RW_TARGET_ENVIRONMENT: z.string().default('sandbox'),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment configuration:')
  console.error(parsed.error.format())
  process.exit(1)
}

export const env = parsed.data
export const corsOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim())
