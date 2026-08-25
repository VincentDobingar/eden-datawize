export interface InitiatePaymentInput {
  amount: number
  currency: string
  reference: string
  /** Payer's phone number, required by mobile-money providers to push a USSD prompt. */
  phone?: string
}

export interface InitiatePaymentResult {
  providerRef: string
  instructions: string
}

export interface WebhookEvent {
  providerRef: string
  status: 'PAID' | 'FAILED'
  raw: unknown
}

/** Raw request data a provider needs to verify its own webhook signature scheme. */
export interface WebhookContext {
  headers: Record<string, string | string[] | undefined>
  rawBody: Buffer
}

export interface PaymentProvider {
  key: string
  initiate(input: InitiatePaymentInput): Promise<InitiatePaymentResult>
  parseWebhook(body: unknown, ctx: WebhookContext): Promise<WebhookEvent> | WebhookEvent
}
