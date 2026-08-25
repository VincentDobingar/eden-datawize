/**
 * Form submission gateway.
 *
 * Every form in the site calls `submitForm` instead of talking to `fetch` directly, so each
 * page's payload stays shaped the way its own Zod schema and inputs produce it — the mapping
 * to the backend's field names/enums lives here, in one place.
 *
 * Auth ('login' / 'register') is intentionally out of scope: those responses carry session
 * tokens rather than a one-off reference, and LoginPage/RegisterPage don't yet have working
 * form state to hand this function a payload — that's a separate piece of work.
 */
import { API_BASE_URL } from './apiBase'

export type FormType = 'newsletter' | 'contact' | 'corporateQuote' | 'enrollment'

export interface SubmitResult {
  success: boolean
  reference?: string
  error?: string
}

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function apiRequest(path: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = res.status === 204 ? {} : await res.json().catch(() => ({}))

  if (!res.ok) {
    const message = (data as { error?: { message?: string } }).error?.message ?? `Request failed (${res.status})`
    throw new ApiError(message, res.status)
  }

  return data
}

/** Frontend form fields use camelCase format keys; the backend enum is SCREAMING_SNAKE_CASE. */
const ENROLLMENT_FORMAT_MAP: Record<string, string> = {
  inPerson: 'IN_PERSON',
  virtual: 'VIRTUAL',
  elearning: 'ELEARNING',
  hybrid: 'HYBRID',
  corporate: 'CORPORATE',
  coaching: 'COACHING',
}

/** Short, human-friendly id derived from a DB record id, for forms whose backend doesn't mint a reference. */
function shortReference(prefix: string, id: unknown): string | undefined {
  if (typeof id !== 'string') return undefined
  return `${prefix}-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`
}

interface EndpointConfig {
  path: string
  toBody: (payload: Record<string, unknown>) => Record<string, unknown>
  toReference: (payload: Record<string, unknown>, data: Record<string, unknown>) => string | undefined
}

const ENDPOINTS: Record<FormType, EndpointConfig> = {
  newsletter: {
    path: '/newsletter/subscribe',
    toBody: (payload) => payload,
    toReference: () => undefined,
  },
  contact: {
    path: '/contact',
    toBody: ({ country, ...rest }) => ({ ...rest, countryCode: country }),
    toReference: (_payload, data) => shortReference('CTC', data.id),
  },
  corporateQuote: {
    path: '/corporate-quotes',
    toBody: ({ country, ...rest }) => ({ ...rest, countryCode: country }),
    toReference: (_payload, data) => shortReference('QT', data.id),
  },
  enrollment: {
    path: '/enrollments',
    toBody: ({ country, paymentMethod, format, ...rest }) => ({
      ...rest,
      countryCode: country,
      paymentMethodId: paymentMethod,
      format: ENROLLMENT_FORMAT_MAP[format as string] ?? format,
    }),
    toReference: (_payload, data) => (typeof data.reference === 'string' ? data.reference : undefined),
  },
}

export async function submitForm(type: FormType, payload: Record<string, unknown>): Promise<SubmitResult> {
  const endpoint = ENDPOINTS[type]

  try {
    const data = await apiRequest(endpoint.path, endpoint.toBody(payload))
    return { success: true, reference: endpoint.toReference(payload, data) }
  } catch (err) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error(`[submitForm:${type}] request failed:`, err)
    }
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}
