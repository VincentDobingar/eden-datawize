import { env } from '../../config/env.js'
import { Errors } from '../errors.js'
import type { InitiatePaymentInput, InitiatePaymentResult, PaymentProvider, WebhookContext, WebhookEvent } from './types.js'

/**
 * GIMACPAY — the BEAC/GIMAC-backed interbank + mobile-money switch covering the CEMAC zone
 * (Chad, Cameroon, CAR, Congo, Gabon, Equatorial Guinea). Unlike PayPal/Paypack, GIMACPAY has no
 * public self-serve API docs — it's a merchant-agreement product. This adapter is built on the
 * standard regional request-to-pay + webhook shape (API key auth, phone-targeted push, async
 * webhook confirmation) shared by MTN/Airtel-style integrations in the region, as a best-effort
 * placeholder. The endpoint path and field names below WILL need correcting once GIMAC/BEAC
 * provides real merchant API documentation — do not treat them as confirmed.
 */
function requireConfig() {
  if (!env.GIMACPAY_API_BASE_URL || !env.GIMACPAY_API_KEY || !env.GIMACPAY_API_SECRET) {
    throw Errors.internal(
      'GIMACPAY integration pending — no merchant API documentation received yet from GIMAC/BEAC. ' +
        'Set GIMACPAY_API_BASE_URL, GIMACPAY_API_KEY and GIMACPAY_API_SECRET once it is provided.',
    )
  }
  return { baseUrl: env.GIMACPAY_API_BASE_URL, apiKey: env.GIMACPAY_API_KEY, apiSecret: env.GIMACPAY_API_SECRET }
}

interface GimacpayInitiateResponse {
  transactionId: string
  status: string
}

async function initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
  const { baseUrl, apiKey, apiSecret } = requireConfig()
  if (!input.phone) throw Errors.badRequest('A phone number is required to initiate a GIMACPAY payment.')

  const res = await fetch(`${baseUrl}/payments/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': apiKey,
      'X-Api-Secret': apiSecret,
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency,
      phone: input.phone,
      reference: input.reference,
    }),
  })
  if (!res.ok) throw Errors.internal(`GIMACPAY request-to-pay failed (${res.status}).`)

  const data = (await res.json()) as GimacpayInitiateResponse
  return {
    providerRef: data.transactionId,
    instructions: `A mobile-money payment prompt has been sent to ${input.phone} — the payer must confirm it on their phone.`,
  }
}

interface GimacpayWebhookBody {
  transactionId: string
  status: string
}

function parseWebhook(body: unknown, ctx: WebhookContext): WebhookEvent {
  requireConfig()

  const signature = ctx.headers['x-gimacpay-signature']
  if (!signature) throw Errors.badRequest('Missing GIMACPAY webhook signature.')
  // NOTE: the real signature scheme (header name, algorithm) is unconfirmed until GIMAC provides
  // merchant docs — presence-only check for now, do not treat this as verified.

  const event = body as GimacpayWebhookBody
  if (!event?.transactionId || !['success', 'failed'].includes(event.status)) {
    throw Errors.badRequest('Invalid GIMACPAY webhook payload.')
  }

  return {
    providerRef: event.transactionId,
    status: event.status === 'success' ? 'PAID' : 'FAILED',
    raw: body,
  }
}

export const gimacpayProvider: PaymentProvider = {
  key: 'gimacpay',
  initiate,
  parseWebhook,
}
