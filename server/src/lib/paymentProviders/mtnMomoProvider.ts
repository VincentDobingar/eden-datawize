import crypto from 'node:crypto'
import { env } from '../../config/env.js'
import { Errors } from '../errors.js'
import { createTokenCache } from './tokenCache.js'
import type { InitiatePaymentInput, InitiatePaymentResult, PaymentProvider, WebhookContext, WebhookEvent } from './types.js'

/**
 * MTN MoMo Collections API (momodeveloper.mtn.com) — same portal, same product ("Collection", NOT
 * "Collection Widget" — that's a different, frontend-only product), used for both Cameroon and
 * Rwanda. Each country is its own subscription on the portal with its own subscription key and its
 * own provisioned API user/API key — so this is a factory, not a singleton, unlike the other
 * providers. MTN doesn't operate in Chad (stays on gimacpayProvider) or cover Airtel Money Rwanda
 * (stays on paypackProvider).
 *
 * Self-serve sandbox: unlike GIMACPAY, credentials come straight from the portal (subscribe, then
 * provision an API user + API key once via its own API — a one-time setup step, not part of every
 * call). Going live for a given country additionally requires MTN's own "go-live" approval for that
 * market — sandbox testing itself doesn't care which country a subscription was provisioned for.
 *
 * Real quirk that shapes this file: requesttopay returns 202 with an EMPTY body — there's no
 * server-issued transaction id. The caller mints its own UUID as X-Reference-Id *before* the call,
 * and that UUID is what identifies the transaction afterwards (used here as providerRef).
 */
interface MtnMomoConfig {
  subscriptionKey?: string
  apiUser?: string
  apiKey?: string
  baseUrl?: string
  targetEnvironment: string
}

function requireConfig(config: MtnMomoConfig, country: string) {
  if (!config.subscriptionKey || !config.apiUser || !config.apiKey) {
    throw Errors.internal(
      `MTN MoMo (${country}) is not configured — set MTN_MOMO_${country.toUpperCase()}_SUBSCRIPTION_KEY, ` +
        `_API_USER and _API_KEY.`,
    )
  }
  return { subscriptionKey: config.subscriptionKey, apiUser: config.apiUser, apiKey: config.apiKey }
}

/**
 * MTN's public docs describe the GET-status response shape clearly (status/financialTransactionId)
 * but don't clearly publish the async callback payload shape or a signature scheme for it — this is
 * mapped on the best available proxy (the status-response shape) and should be corrected once a real
 * callback is observed. There is no documented signature to verify: treat the callback URL itself as
 * the only protection until MTN's docs or support confirm otherwise (e.g. an unguessable path segment).
 */
interface MtnMomoWebhookBody {
  referenceId?: string
  externalId?: string
  status: string
  financialTransactionId?: string
}

function createMtnMomoProvider(country: string, config: MtnMomoConfig): PaymentProvider {
  const baseUrl = config.baseUrl ?? 'https://sandbox.momodeveloper.mtn.com'

  const getAccessToken = createTokenCache(async () => {
    const { subscriptionKey, apiUser, apiKey } = requireConfig(config, country)
    const res = await fetch(`${baseUrl}/collection/token/`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiUser}:${apiKey}`).toString('base64')}`,
        'Ocp-Apim-Subscription-Key': subscriptionKey,
        'X-Target-Environment': config.targetEnvironment,
      },
    })
    if (!res.ok) throw Errors.internal(`MTN MoMo (${country}) token request failed (${res.status}).`)
    const data = (await res.json()) as { access_token: string; expires_in: number }
    return { token: data.access_token, expiresInSeconds: data.expires_in }
  })

  async function initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult> {
    const { subscriptionKey } = requireConfig(config, country)
    if (!input.phone) throw Errors.badRequest('A phone number is required to initiate an MTN MoMo payment.')
    const token = await getAccessToken()

    const referenceId = crypto.randomUUID()
    const res = await fetch(`${baseUrl}/collection/v1_0/requesttopay`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Ocp-Apim-Subscription-Key': subscriptionKey,
        'X-Target-Environment': config.targetEnvironment,
        'X-Reference-Id': referenceId,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: input.amount.toFixed(2),
        currency: input.currency,
        externalId: input.reference.replace(/[^a-zA-Z0-9]/g, ''),
        payer: { partyIdType: 'MSISDN', partyId: input.phone.replace(/\D/g, '') },
        payerMessage: 'Eden Datawize enrollment payment',
        payeeNote: input.reference,
      }),
    })
    if (res.status !== 202) throw Errors.internal(`MTN MoMo (${country}) requesttopay failed (${res.status}).`)

    return {
      providerRef: referenceId,
      instructions: `A USSD payment prompt has been sent to ${input.phone} — the payer must confirm it on their phone.`,
    }
  }

  function parseWebhook(body: unknown, _ctx: WebhookContext): WebhookEvent {
    requireConfig(config, country)

    const event = body as MtnMomoWebhookBody
    const providerRef = event.referenceId ?? event.externalId
    if (!providerRef || !['SUCCESSFUL', 'FAILED'].includes(event.status)) {
      throw Errors.badRequest(`Invalid MTN MoMo (${country}) webhook payload.`)
    }

    return { providerRef, status: event.status === 'SUCCESSFUL' ? 'PAID' : 'FAILED', raw: body }
  }

  return { key: `mtn-momo-${country}`, initiate, parseWebhook }
}

export const mtnMomoCameroonProvider = createMtnMomoProvider('cm', {
  subscriptionKey: env.MTN_MOMO_CM_SUBSCRIPTION_KEY,
  apiUser: env.MTN_MOMO_CM_API_USER,
  apiKey: env.MTN_MOMO_CM_API_KEY,
  baseUrl: env.MTN_MOMO_CM_BASE_URL,
  targetEnvironment: env.MTN_MOMO_CM_TARGET_ENVIRONMENT,
})

export const mtnMomoRwandaProvider = createMtnMomoProvider('rw', {
  subscriptionKey: env.MTN_MOMO_RW_SUBSCRIPTION_KEY,
  apiUser: env.MTN_MOMO_RW_API_USER,
  apiKey: env.MTN_MOMO_RW_API_KEY,
  baseUrl: env.MTN_MOMO_RW_BASE_URL,
  targetEnvironment: env.MTN_MOMO_RW_TARGET_ENVIRONMENT,
})
