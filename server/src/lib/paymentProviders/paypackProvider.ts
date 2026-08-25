import crypto from 'node:crypto'
import { env } from '../../config/env.js'
import { Errors } from '../errors.js'
import { createTokenCache } from './tokenCache.js'
import type { InitiatePaymentInput, InitiatePaymentResult, PaymentProvider, WebhookContext, WebhookEvent } from './types.js'

/**
 * Paypack (docs.paypack.rw) — chosen as the single Rwanda mobile-money aggregator (MTN MoMo +
 * Airtel Money behind one API) over a direct MTN/Airtel integration. Built directly against
 * Paypack's published docs (auth, cashin, webhooks), so unlike gimacpayProvider this is not a
 * best-effort guess.
 */
const BASE_URL = 'https://payments.paypack.rw/api'

function requireConfig() {
  if (!env.PAYPACK_CLIENT_ID || !env.PAYPACK_CLIENT_SECRET) {
    throw Errors.internal('Paypack is not configured — set PAYPACK_CLIENT_ID and PAYPACK_CLIENT_SECRET.')
  }
  return { clientId: env.PAYPACK_CLIENT_ID, clientSecret: env.PAYPACK_CLIENT_SECRET }
}

const getAccessToken = createTokenCache(async () => {
  const { clientId, clientSecret } = requireConfig()
  const res = await fetch(`${BASE_URL}/auth/agents/authorize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }),
  })
  if (!res.ok) throw Errors.internal(`Paypack authorization failed (${res.status}).`)
  const data = (await res.json()) as { access: string; expires: string }
  const expiresInSeconds = Math.max(1, Math.round((new Date(data.expires).getTime() - Date.now()) / 1000))
  return { token: data.access, expiresInSeconds }
})

interface PaypackCashinResponse {
  ref: string
  status: string
}

/** Paypack expects the local "078xxxxxxx" shape — strip any +250/leading noise, keep the 9-digit
 * subscriber number, and prepend a single 0 (works regardless of whether the input already has a
 * country code, a leading 0, spaces, or both). */
function toLocalRwandaFormat(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return `0${digits.slice(-9)}`
}

async function initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
  requireConfig()
  if (!input.phone) throw Errors.badRequest('A phone number is required to initiate a Paypack payment.')
  const token = await getAccessToken()

  const res = await fetch(`${BASE_URL}/transactions/cashin`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Idempotency-Key': input.reference.slice(0, 32),
    },
    body: JSON.stringify({ amount: input.amount, number: toLocalRwandaFormat(input.phone) }),
  })
  if (!res.ok) throw Errors.internal(`Paypack cashin request failed (${res.status}).`)

  const data = (await res.json()) as PaypackCashinResponse
  return {
    providerRef: data.ref,
    instructions: `A USSD payment prompt has been sent to ${input.phone} — the payer must confirm it on their phone.`,
  }
}

interface PaypackWebhookBody {
  event_id: string
  kind: string
  data: { ref: string; status: string }
}

function verifySignature(rawBody: Buffer, signatureHeader: string | string[] | undefined): void {
  if (!env.PAYPACK_WEBHOOK_SECRET) {
    throw Errors.internal('Paypack is not configured — set PAYPACK_WEBHOOK_SECRET to verify webhook signatures.')
  }
  const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader
  if (!signature) throw Errors.badRequest('Missing Paypack webhook signature.')

  const expected = crypto.createHmac('sha256', env.PAYPACK_WEBHOOK_SECRET).update(rawBody).digest('base64')
  const expectedBuf = Buffer.from(expected)
  const actualBuf = Buffer.from(signature)
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    throw Errors.badRequest('Invalid Paypack webhook signature.')
  }
}

function parseWebhook(body: unknown, ctx: WebhookContext): WebhookEvent {
  verifySignature(ctx.rawBody, ctx.headers['x-paypack-signature'])

  const event = body as PaypackWebhookBody
  if (!event?.data?.ref || !['successful', 'failed'].includes(event.data.status)) {
    throw Errors.badRequest('Invalid Paypack webhook payload.')
  }

  return {
    providerRef: event.data.ref,
    status: event.data.status === 'successful' ? 'PAID' : 'FAILED',
    raw: body,
  }
}

export const paypackProvider: PaymentProvider = {
  key: 'paypack',
  initiate,
  parseWebhook,
}
