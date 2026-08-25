import rateLimit from 'express-rate-limit'

/** Login / register / password reset — tight limit to slow down credential stuffing. */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts. Please try again later.' } },
})

/** Public write endpoints (contact, quote request, newsletter, enrollment) — spam protection. */
export const publicWriteRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many submissions. Please try again later.' } },
})

/** General API-wide baseline. */
export const generalRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
})
