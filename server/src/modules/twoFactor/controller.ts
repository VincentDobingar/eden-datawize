import type { Request, Response } from 'express'
import * as twoFactorService from './service.js'
import { Errors } from '../../lib/errors.js'
import { writeAudit } from '../../lib/audit.js'

export async function status(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  res.json(await twoFactorService.getStatus(req.user.id))
}

export async function setup(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  res.json(await twoFactorService.setupTwoFactor(req.user.id))
}

export async function enable(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  const result = await twoFactorService.enableTwoFactor(req.user.id, req.body.code)
  await writeAudit({ req, action: 'enable-2fa', entityType: 'user', entityId: req.user.id })
  res.json(result)
}

export async function disable(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  await twoFactorService.disableTwoFactor(req.user.id, req.body.code)
  await writeAudit({ req, action: 'disable-2fa', entityType: 'user', entityId: req.user.id })
  res.status(204).send()
}
