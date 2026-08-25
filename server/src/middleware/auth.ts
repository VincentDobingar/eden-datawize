import type { NextFunction, Request, Response } from 'express'
import type { Role } from '@prisma/client'
import { verifyAccessToken } from '../lib/jwt.js'
import { Errors } from '../lib/errors.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { id: string; role: Role }
      /** Raw request body bytes, stashed by express.json()'s verify hook in app.ts — needed for
       * payment-provider webhook signature verification (e.g. Paypack's HMAC-over-raw-body). */
      rawBody?: Buffer
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    next(Errors.unauthorized('Missing bearer token'))
    return
  }
  try {
    const payload = verifyAccessToken(header.slice('Bearer '.length))
    req.user = { id: payload.sub, role: payload.role }
    next()
  } catch {
    next(Errors.unauthorized('Invalid or expired token'))
  }
}

/** Attaches req.user if a valid token is present, but never rejects the request. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = verifyAccessToken(header.slice('Bearer '.length))
      req.user = { id: payload.sub, role: payload.role }
    } catch {
      // ignore invalid token on optional routes
    }
  }
  next()
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(Errors.unauthorized())
      return
    }
    if (!roles.includes(req.user.role)) {
      next(Errors.forbidden('You do not have permission to perform this action.'))
      return
    }
    next()
  }
}

/** Roles that can manage day-to-day content and operations (short of super-admin-only settings). */
export const ADMIN_ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN']

/** Roles that can reach the /administration back-office at all — mirrors the frontend's ADMIN_PORTAL_ROLES. */
export const ADMIN_PORTAL_ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN', 'ENROLLMENT_MANAGER', 'FINANCE_MANAGER']
