import crypto from 'node:crypto'
import { Errors } from '../errors.js'
import type { InitiatePaymentInput, InitiatePaymentResult, PaymentProvider, WebhookContext, WebhookEvent } from './types.js'

/**
 * No real charge is ever attempted — this exists so the payment engine (Payment rows, webhook
 * reconciliation, enrollment status bump, confirmation email) can be built and tested end-to-end
 * before any aggregator credentials exist. Never wired into the public enrollment flow — only
 * reachable through the admin-only /payments/simulate tool. See registry.ts for where a real
 * provider gets mapped in once one is chosen.
 */
export const stubProvider: PaymentProvider = {
  key: 'stub',

  async initiate(_input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    return {
      providerRef: `STUB-${crypto.randomUUID()}`,
      instructions: 'No real charge attempted — use the admin Payments tool to simulate the outcome.',
    }
  },

  parseWebhook(body: unknown, _ctx: WebhookContext): WebhookEvent {
    if (
      typeof body !== 'object' || body === null ||
      typeof (body as Record<string, unknown>).providerRef !== 'string' ||
      !['PAID', 'FAILED'].includes((body as Record<string, unknown>).status as string)
    ) {
      throw Errors.badRequest('Invalid webhook payload.')
    }
    const { providerRef, status } = body as { providerRef: string; status: 'PAID' | 'FAILED' }
    return { providerRef, status, raw: body }
  },
}
