import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { writeAudit } from '../../lib/audit.js'
import { sendMail } from '../../lib/mailer.js'
import { corporateQuoteAcknowledgementEmail } from '../../lib/emailTemplates.js'

export async function create(req: Request, res: Response) {
  const quote = await prisma.corporateQuoteRequest.create({ data: req.body })
  const { subject, html, text } = corporateQuoteAcknowledgementEmail(quote.contactName, quote.organizationName)
  await sendMail({ to: quote.email, subject, html, text })
  res.status(201).json({ id: quote.id, status: quote.status })
}

export async function list(_req: Request, res: Response) {
  const quotes = await prisma.corporateQuoteRequest.findMany({ orderBy: { createdAt: 'desc' } })
  res.json(quotes)
}

export async function get(req: Request, res: Response) {
  const quote = await prisma.corporateQuoteRequest.findUnique({ where: { id: req.params.id } })
  if (!quote) throw Errors.notFound('Quote request not found.')
  res.json(quote)
}

export async function update(req: Request, res: Response) {
  const quote = await prisma.corporateQuoteRequest.update({ where: { id: req.params.id }, data: req.body })
  await writeAudit({ req, action: 'update', entityType: 'corporateQuoteRequest', entityId: quote.id, metadata: req.body })
  res.json(quote)
}
