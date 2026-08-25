export interface Country {
  code: string
  dialCode: string
  priority: boolean
  currency: 'XAF' | 'RWF' | 'USD' | 'EUR'
  timezone?: string
}

/**
 * Seed list — meant to be extended from the back-office once available.
 * Chad and Rwanda are the two priority markets and always sort first.
 */
export const countries: Country[] = [
  { code: 'td', dialCode: '+235', priority: true, currency: 'XAF', timezone: 'Africa/Ndjamena' },
  { code: 'rw', dialCode: '+250', priority: true, currency: 'RWF', timezone: 'Africa/Kigali' },
  { code: 'cm', dialCode: '+237', priority: false, currency: 'XAF' },
  { code: 'sn', dialCode: '+221', priority: false, currency: 'USD' },
  { code: 'ci', dialCode: '+225', priority: false, currency: 'USD' },
  { code: 'cd', dialCode: '+243', priority: false, currency: 'USD' },
  { code: 'cg', dialCode: '+242', priority: false, currency: 'XAF' },
  { code: 'ke', dialCode: '+254', priority: false, currency: 'USD' },
  { code: 'ng', dialCode: '+234', priority: false, currency: 'USD' },
  { code: 'za', dialCode: '+27', priority: false, currency: 'USD' },
  { code: 'bj', dialCode: '+229', priority: false, currency: 'XAF' },
  { code: 'tg', dialCode: '+228', priority: false, currency: 'XAF' },
  { code: 'ml', dialCode: '+223', priority: false, currency: 'XAF' },
  { code: 'ne', dialCode: '+227', priority: false, currency: 'XAF' },
  { code: 'ga', dialCode: '+241', priority: false, currency: 'XAF' },
  { code: 'ug', dialCode: '+256', priority: false, currency: 'USD' },
  { code: 'fr', dialCode: '+33', priority: false, currency: 'EUR' },
  { code: 'be', dialCode: '+32', priority: false, currency: 'EUR' },
  { code: 'ca', dialCode: '+1', priority: false, currency: 'USD' },
]

export const priorityCountries = countries.filter((c) => c.priority)
