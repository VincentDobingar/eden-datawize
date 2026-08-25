import { z } from 'zod'

export const initiatePaymentSchema = z.object({
  enrollmentId: z.string().uuid(),
})

// Real provider webhook payloads don't share one shape (Paypack nests under `data`, PayPal uses
// `event_type`/`resource`) — each provider's own parseWebhook validates its actual shape instead.
export const webhookSchema = z.record(z.string(), z.unknown())

export const simulateSchema = z.object({
  paymentId: z.string().uuid(),
  status: z.enum(['PAID', 'FAILED']),
})
