import type { Request, Response } from 'express'
import * as service from './service.js'
import { writeAudit } from '../../lib/audit.js'

export async function initiate(req: Request, res: Response) {
  const result = await service.initiatePayment(req.body.enrollmentId)
  await writeAudit({ req, action: 'initiate-payment', entityType: 'payment', entityId: result.paymentId })
  res.status(201).json(result)
}

export async function webhook(req: Request, res: Response) {
  const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(req.body))
  await service.handleWebhook(req.params.provider, req.body, { headers: req.headers, rawBody })
  res.status(204).send()
}

export async function simulate(req: Request, res: Response) {
  const payment = await service.simulatePayment(req.body.paymentId, req.body.status)
  await writeAudit({ req, action: 'simulate-payment', entityType: 'payment', entityId: payment.id, metadata: { status: req.body.status } })
  res.json(payment)
}
