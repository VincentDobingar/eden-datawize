import { stubProvider } from './stubProvider.js'
import { paypalProvider } from './paypalProvider.js'
import { paypackProvider } from './paypackProvider.js'
import { gimacpayProvider } from './gimacpayProvider.js'
import { mtnMomoCameroonProvider, mtnMomoRwandaProvider } from './mtnMomoProvider.js'
import type { PaymentProvider } from './types.js'

const PROVIDERS: Record<string, PaymentProvider> = {
  stub: stubProvider,
  paypal: paypalProvider,
  paypack: paypackProvider,
  gimacpay: gimacpayProvider,
  'mtn-momo-cm': mtnMomoCameroonProvider,
  'mtn-momo-rw': mtnMomoRwandaProvider,
}

/**
 * Maps a PaymentMethodConfig.code (see src/data/paymentMethods.ts) to the provider that processes
 * it. 'mobile-money-other' stays on 'stub' — it's a generic catch-all, not tied to a real provider.
 * Every real provider still fails loud (throws) until its own env vars are configured — this
 * mapping being live does not mean any of them can actually be used yet.
 */
const METHOD_PROVIDER: Record<string, string> = {
  'card-rw': 'paypal',
  'card-other': 'paypal',
  'mtn-momo-rw': 'mtn-momo-rw',
  'airtel-money-rw': 'paypack',
  'airtel-money-td': 'gimacpay',
  'moov-money-td': 'gimacpay',
  'mtn-momo-cm': 'mtn-momo-cm',
}

export function getProviderForMethod(methodCode: string): PaymentProvider {
  const key = METHOD_PROVIDER[methodCode] ?? 'stub'
  return PROVIDERS[key] ?? stubProvider
}

export function getProviderByKey(key: string): PaymentProvider | undefined {
  return PROVIDERS[key]
}
