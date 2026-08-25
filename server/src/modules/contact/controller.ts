import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { writeAudit } from '../../lib/audit.js'
import { sendMail } from '../../lib/mailer.js'
import { contactAcknowledgementEmail } from '../../lib/emailTemplates.js'

export async function create(req: Request, res: Response) {
  const message = await prisma.contactMessage.create({ data: req.body })
  const { subject, html, text } = contactAcknowledgementEmail(message.name, message.subject)
  await sendMail({ to: message.email, subject, html, text })
  res.status(201).json({ id: message.id })
}

export async function list(_req: Request, res: Response) {
  res.json(await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }))
}

export async function get(req: Request, res: Response) {
  const message = await prisma.contactMessage.findUnique({ where: { id: req.params.id } })
  if (!message) throw Errors.notFound('Message not found.')
  res.json(message)
}

export async function update(req: Request, res: Response) {
  const message = await prisma.contactMessage.update({ where: { id: req.params.id }, data: req.body })
  await writeAudit({ req, action: 'update', entityType: 'contactMessage', entityId: message.id, metadata: req.body })
  res.json(message)
}
