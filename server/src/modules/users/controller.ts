import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { hashPassword } from '../../lib/password.js'
import { writeAudit } from '../../lib/audit.js'

const publicSelect = {
  id: true, email: true, firstName: true, lastName: true, role: true,
  countryCode: true, preferredLanguage: true, isActive: true, createdAt: true,
} as const

export async function list(req: Request, res: Response) {
  const role = typeof req.query.role === 'string' ? req.query.role : undefined
  const users = await prisma.user.findMany({
    where: role ? { role: role as never } : undefined,
    select: publicSelect,
    orderBy: { createdAt: 'desc' },
  })
  res.json(users)
}

export async function get(req: Request, res: Response) {
  const user = await prisma.user.findUnique({ where: { id: req.params.id }, select: publicSelect })
  if (!user) throw Errors.notFound('User not found.')
  res.json(user)
}

export async function createStaff(req: Request, res: Response) {
  const { password, ...rest } = req.body
  const existing = await prisma.user.findUnique({ where: { email: rest.email } })
  if (existing) throw Errors.conflict('An account with this email already exists.')

  const passwordHash = await hashPassword(password)
  const user = await prisma.user.create({ data: { ...rest, passwordHash }, select: publicSelect })
  await writeAudit({ req, action: 'create', entityType: 'user', entityId: user.id, metadata: { role: user.role } })
  res.status(201).json(user)
}

export async function updateRole(req: Request, res: Response) {
  if (req.params.id === req.user!.id) throw Errors.forbidden('You cannot change your own role.')
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { role: req.body.role }, select: publicSelect })
  await writeAudit({ req, action: 'update-role', entityType: 'user', entityId: user.id, metadata: { role: user.role } })
  res.json(user)
}

export async function updateStatus(req: Request, res: Response) {
  if (req.params.id === req.user!.id && req.body.isActive === false) {
    throw Errors.forbidden('You cannot deactivate your own account.')
  }
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { isActive: req.body.isActive }, select: publicSelect })
  await writeAudit({ req, action: 'update-status', entityType: 'user', entityId: user.id, metadata: { isActive: user.isActive } })
  res.json(user)
}
