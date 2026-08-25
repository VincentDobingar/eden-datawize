import { env } from '../../config/env.js'
import { Errors } from '../errors.js'
import { createTokenCache } from './tokenCache.js'
import type { InitiatePaymentInput, InitiatePaymentResult, PaymentProvider, WebhookContext, WebhookEvent } from './types.js'

/**
 * PayPal Orders API v2. Engine only — no capture route or learner-facing redirect is wired yet
 * (per the "no live payment flow visible to a learner" rule). initiate() creates the order and
 * returns the buyer's approve link in `instructions`; a real learner-facing flow would still need
 * to redirect the buyer there, then call POST /v2/checkout/orders/{id}/capture on return before any
 * webhook could legitimately fire. That capture step is deliberately not built yet.
 */
const BASE_URL = env.PAYPAL_ENVIRONMENT === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'

function requireConfig() {
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
    throw Errors.internal('PayPal is not configured — set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.')
  }
  return { clientId: env.PAYPAL_CLIENT_ID, clientSecret: env.PAYPAL_CLIENT_SECRET }
}

const getAccessToken = createTokenCache(async () => {
  const { clientId, clientSecret } = requireConfig()
  const res = await fetch(`${BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) throw Errors.internal(`PayPal OAuth token request failed (${res.status}).`)
  const data = (await res.json()) as { access_token: string; expires_in: number }
  return { token: data.access_token, expiresInSeconds: data.expires_in }
})

interface PayPalOrderLink {
  rel: string
  href: string
}

interface PayPalOrder {
  id: string
  status: string
  links: PayPalOrderLink[]
}

async function initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
  requireConfig()
  const token = await getAccessToken()

  const res = await fetch(`${BASE_URL}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': input.reference,
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          custom_id: input.reference,
          amount: { currency_code: input.currency, value: input.amount.toFixed(2) },
        },
      ],
    }),
  })
  if (!res.ok) throw Errors.internal(`PayPal order creation failed (${res.status}).`)

  const order = (await res.json()) as PayPalOrder
  const approveLink = order.links.find((l) => l.rel === 'approve' || l.rel === 'payer-action')

  return {
    providerRef: order.id,
    instructions: approveLink
      ? `Redirect the payer to: ${approveLink.href}`
      : 'Order created — no approve link returned.',
  }
}

interface PayPalCaptureResource {
  id: string
  supplementary_data?: { related_ids?: { order_id?: string } }
}

interface PayPalWebhookBody {
  event_type: string
  resource: PayPalCaptureResource
}

async function verifySignature(body: unknown, ctx: WebhookContext): Promise<void> {
  if (!env.PAYPAL_WEBHOOK_ID) {
    throw Errors.internal('PayPal is not configured — set PAYPAL_WEBHOOK_ID to verify webhook signatures.')
  }
  const token = await getAccessToken()
  const h = ctx.headers
  const res = await fetch(`${BASE_URL}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      auth_algo: h['paypal-auth-algo'],
      cert_url: h['paypal-cert-url'],
      transmission_id: h['paypal-transmission-id'],
      transmission_sig: h['paypal-transmission-sig'],
      transmission_time: h['paypal-transmission-time'],
      webhook_id: env.PAYPAL_WEBHOOK_ID,
      webhook_event: body,
    }),
  })
  if (!res.ok) throw Errors.badRequest('PayPal webhook signature verification request failed.')
  const result = (await res.json()) as { verification_status: string }
  if (result.verification_status !== 'SUCCESS') throw Errors.badRequest('Invalid PayPal webhook signature.')
}

async function parseWebhook(body: unknown, ctx: WebhookContext): Promise<WebhookEvent> {
  await verifySignature(body, ctx)

  const event = body as PayPalWebhookBody
  let status: 'PAID' | 'FAILED'
  if (event.event_type === 'PAYMENT.CAPTURE.COMPLETED') status = 'PAID'
  else if (event.event_type === 'PAYMENT.CAPTURE.DENIED') status = 'FAILED'
  else throw Errors.badRequest(`Unhandled PayPal event type: ${event.event_type}`)

  // Capture webhooks reference the capture object, not the order id we stored as providerRef.
  const providerRef = event.resource.supplementary_data?.related_ids?.order_id ?? event.resource.id
  return { providerRef, status, raw: body }
}

export const paypalProvider: PaymentProvider = {
  key: 'paypal',
  initiate,
  parseWebhook,
}
