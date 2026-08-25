export interface PaymentMethod {
  id: string
  label: string
  countryCodes: string[]
  /** No payment gateway is wired up yet — every method is manual/pending until credentials are provided. */
  status: 'manual' | 'pendingIntegration'
}

/**
 * Extensible payment architecture. No live payment gateway is integrated in this phase —
 * every method below is either handled manually by the Eden Datawize team or explicitly
 * flagged as pending integration, per the requirement to never simulate a live payment flow.
 */
export const paymentMethods: PaymentMethod[] = [
  { id: 'airtel-money-td', label: 'Airtel Money', countryCodes: ['td'], status: 'pendingIntegration' },
  { id: 'moov-money-td', label: 'Moov Money', countryCodes: ['td'], status: 'pendingIntegration' },
  { id: 'bank-transfer-td', label: 'Virement bancaire', countryCodes: ['td'], status: 'manual' },
  { id: 'mtn-momo-rw', label: 'MTN MoMo', countryCodes: ['rw'], status: 'pendingIntegration' },
  { id: 'mtn-momo-cm', label: 'MTN MoMo', countryCodes: ['cm'], status: 'pendingIntegration' },
  { id: 'airtel-money-rw', label: 'Airtel Money', countryCodes: ['rw'], status: 'pendingIntegration' },
  { id: 'card-rw', label: 'Carte bancaire', countryCodes: ['rw'], status: 'pendingIntegration' },
  { id: 'bank-transfer-rw', label: 'Virement bancaire', countryCodes: ['rw'], status: 'manual' },
  { id: 'mobile-money-other', label: 'Mobile Money', countryCodes: ['*'], status: 'pendingIntegration' },
  { id: 'card-other', label: 'Carte bancaire', countryCodes: ['*'], status: 'pendingIntegration' },
  { id: 'bank-transfer-other', label: 'Virement bancaire', countryCodes: ['*'], status: 'manual' },
  { id: 'manual', label: 'Paiement manuel (organisé avec notre équipe)', countryCodes: ['*'], status: 'manual' },
]

export function getPaymentMethodsForCountry(countryCode: string): PaymentMethod[] {
  return paymentMethods.filter((m) => m.countryCodes.includes(countryCode) || m.countryCodes.includes('*'))
}
