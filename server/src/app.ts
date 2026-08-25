import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import { env, corsOrigins } from './config/env.js'
import { generalRateLimit } from './middleware/rateLimit.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

import { authRouter } from './modules/auth/routes.js'
import { usersRouter } from './modules/users/routes.js'
import { twoFactorRouter } from './modules/twoFactor/routes.js'
import { coursesRouter } from './modules/courses/routes.js'
import { sessionsRouter } from './modules/sessions/routes.js'
import { enrollmentsRouter } from './modules/enrollments/routes.js'
import { paymentsRouter } from './modules/payments/routes.js'
import { corporateQuotesRouter } from './modules/corporateQuotes/routes.js'
import { contactRouter } from './modules/contact/routes.js'
import { newsletterRouter } from './modules/newsletter/routes.js'
import { resourcesRouter } from './modules/content/resources.js'
import { blogRouter } from './modules/content/blog.js'
import { faqRouter } from './modules/content/faq.js'
import { eventsRouter } from './modules/content/events.js'
import { testimonialsRouter } from './modules/content/testimonials.js'
import { partnersRouter } from './modules/content/partners.js'
import { trainersRouter } from './modules/content/trainers.js'
import { countriesRouter } from './modules/config/countries.js'
import { currenciesRouter } from './modules/config/currencies.js'
import { paymentMethodsRouter } from './modules/config/paymentMethods.js'
import { auditRouter } from './modules/audit/routes.js'
import { dashboardRouter } from './modules/dashboard/routes.js'

export const app = express()

// Behind a single reverse proxy in production (cPanel/Passenger) — trust its X-Forwarded-For so
// express-rate-limit identifies real client IPs instead of throwing ERR_ERL_UNEXPECTED_X_FORWARDED_FOR.
app.set('trust proxy', 1)

app.use(helmet())
app.use(cors({ origin: corsOrigins, credentials: true }))
// verify stashes the raw bytes on req.rawBody — needed by payment providers (e.g. Paypack) whose
// webhook signature is an HMAC over the exact raw request body, not a re-serialized req.body.
app.use(express.json({ limit: '2mb', verify: (req, _res, buf) => { (req as express.Request).rawBody = buf } }))
app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'))
app.use(generalRateLimit)

app.get('/health', (_req, res) => res.json({ status: 'ok', env: env.NODE_ENV }))

const api = express.Router()
api.use('/auth', authRouter)
api.use('/users', usersRouter)
api.use('/2fa', twoFactorRouter)
api.use('/courses', coursesRouter)
api.use('/sessions', sessionsRouter)
api.use('/enrollments', enrollmentsRouter)
api.use('/payments', paymentsRouter)
api.use('/corporate-quotes', corporateQuotesRouter)
api.use('/contact', contactRouter)
api.use('/newsletter', newsletterRouter)
api.use('/resources', resourcesRouter)
api.use('/blog', blogRouter)
api.use('/faq', faqRouter)
api.use('/events', eventsRouter)
api.use('/testimonials', testimonialsRouter)
api.use('/partners', partnersRouter)
api.use('/trainers', trainersRouter)
api.use('/countries', countriesRouter)
api.use('/currencies', currenciesRouter)
api.use('/payment-methods', paymentMethodsRouter)
api.use('/audit-logs', auditRouter)
api.use('/dashboard', dashboardRouter)

app.use(env.API_BASE_PATH, api)

app.use(notFoundHandler)
app.use(errorHandler)
