import type { Lang } from '@/i18n/routes'

const INTL_LOCALE: Record<Lang, string> = { fr: 'fr-FR', en: 'en-US' }

export type CurrencyCode = 'XAF' | 'RWF' | 'USD' | 'EUR'

export function formatDate(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'long', year: 'numeric' }): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], opts).format(new Date(iso))
}

export function formatDateTime(iso: string, lang: Lang, timeZone?: string): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso))
}

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(INTL_LOCALE[lang]).format(value)
}

/**
 * Displays a price with its currency code always visible (never inferred),
 * per the requirement to avoid ambiguity across XAF / RWF / USD / EUR.
 */
export function formatPrice(amount: number, currency: CurrencyCode, lang: Lang): string {
  const formatted = new Intl.NumberFormat(INTL_LOCALE[lang], {
    maximumFractionDigits: 0,
  }).format(amount)
  return `${formatted} ${currency}`
}

export const TIMEZONES = {
  td: 'Africa/Ndjamena',
  rw: 'Africa/Kigali',
} as const
