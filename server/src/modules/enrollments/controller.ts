import type { Request, Response } from 'express'
import * as service from './service.js'
import { Errors } from '../../lib/errors.js'

export async function create(req: Request, res: Response) {
  const enrollment = await service.createEnrollment(req.body)
  res.status(201).json({ id: enrollment.id, reference: enrollment.reference, status: enrollment.status })
}

export async function list(req: Request, res: Response) {
  res.json(await service.listEnrollments(req.query as never))
}

export async function get(req: Request, res: Response) {
  res.json(await service.getEnrollment(req.params.id))
}

export async function getByReference(req: Request, res: Response) {
  res.json(await service.getEnrollmentByReference(req.params.reference))
}

export async function mine(req: Request, res: Response) {
  if (!req.user) throw Errors.unauthorized()
  res.json(await service.listMyEnrollments(req.user.id))
}

export async function update(req: Request, res: Response) {
  res.json(await service.updateEnrollment(req.params.id, req.body))
}
