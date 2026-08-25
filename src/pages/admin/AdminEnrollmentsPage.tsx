import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Select } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'

const STATUS_VALUES = ['PENDING', 'CONFIRMED', 'WAITLISTED', 'CANCELLED'] as const
const PAYMENT_STATUS_VALUES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'MANUAL'] as const

interface PaymentRow {
  id: string
  status: (typeof PAYMENT_STATUS_VALUES)[number]
}

interface EnrollmentRow {
  id: string
  reference: string
  firstName: string
  lastName: string
  email: string
  countryCode: string
  status: (typeof STATUS_VALUES)[number]
  paymentStatus: (typeof PAYMENT_STATUS_VALUES)[number]
  paymentMethodId: string | null
  payments: PaymentRow[]
  createdAt: string
  course: { slug: string; titleFr: string; titleEn: string } | null
}

export default function AdminEnrollmentsPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<EnrollmentRow[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [updateError, setUpdateError] = useState(false)
  const [paymentActionId, setPaymentActionId] = useState<string | null>(null)
  const [instructionsByEnrollment, setInstructionsByEnrollment] = useState<Record<string, string>>({})

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    const params = new URLSearchParams()
    if (statusFilter) params.set('status', statusFilter)
    if (paymentStatusFilter) params.set('paymentStatus', paymentStatusFilter)
    auth.apiFetch<EnrollmentRow[]>(`/enrollments${params.toString() ? `?${params}` : ''}`)
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user, statusFilter, paymentStatusFilter])

  useEffect(() => {
    load()
  }, [load])

  async function updateField(id: string, field: 'status' | 'paymentStatus', value: string) {
    const previous = rows
    setRows((current) => current.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
    setUpdateError(false)
    try {
      await auth.apiFetch(`/enrollments/${id}`, { method: 'PATCH', body: JSON.stringify({ [field]: value }) })
    } catch {
      setRows(previous)
      setUpdateError(true)
    }
  }

  async function handleInitiatePayment(enrollmentId: string) {
    setPaymentActionId(enrollmentId)
    setUpdateError(false)
    try {
      const result = await auth.apiFetch<{ paymentId: string; instructions: string }>(
        '/payments/initiate',
        { method: 'POST', body: JSON.stringify({ enrollmentId }) },
      )
      setInstructionsByEnrollment((current) => ({ ...current, [enrollmentId]: result.instructions }))
      setRows((current) => current.map((r) => (
        r.id === enrollmentId ? { ...r, payments: [...r.payments, { id: result.paymentId, status: 'PENDING' }] } : r
      )))
    } catch {
      setUpdateError(true)
    } finally {
      setPaymentActionId(null)
    }
  }

  async function handleSimulatePayment(enrollmentId: string, paymentId: string, status: 'PAID' | 'FAILED') {
    setPaymentActionId(enrollmentId)
    setUpdateError(false)
    try {
      await auth.apiFetch('/payments/simulate', { method: 'POST', body: JSON.stringify({ paymentId, status }) })
      load()
    } catch {
      setUpdateError(true)
    } finally {
      setPaymentActionId(null)
    }
  }

  return (
    <>
      <Seo title={t('enrollments.meta.title')} description={t('enrollments.meta.description')} lang={lang} path={path('adminEnrollments')} alternates={getAlternatePaths('adminEnrollments')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('enrollments.title')}</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:max-w-md">
        <Select label={t('enrollments.filters.status')} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{t('enrollments.filters.all')}</option>
          {STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{t(`enrollments.statusValues.${s}`)}</option>
          ))}
        </Select>
        <Select label={t('enrollments.filters.paymentStatus')} value={paymentStatusFilter} onChange={(e) => setPaymentStatusFilter(e.target.value)}>
          <option value="">{t('enrollments.filters.all')}</option>
          {PAYMENT_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{t(`enrollments.paymentStatusValues.${s}`)}</option>
          ))}
        </Select>
      </div>

      {(error || updateError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('enrollments.error') : t('enrollments.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : rows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('enrollments.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('enrollments.table.reference')}</th>
                <th className="px-4 py-3">{t('enrollments.table.learner')}</th>
                <th className="px-4 py-3">{t('enrollments.table.course')}</th>
                <th className="px-4 py-3">{t('enrollments.table.country')}</th>
                <th className="px-4 py-3">{t('enrollments.table.status')}</th>
                <th className="px-4 py-3">{t('enrollments.table.payment')}</th>
                <th className="px-4 py-3">{t('enrollments.payment.column')}</th>
                <th className="px-4 py-3">{t('enrollments.table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-navy-950">{row.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-950">{row.firstName} {row.lastName}</p>
                    <p className="text-xs text-ink-soft">{row.email}</p>
                  </td>
                  <td className="px-4 py-3 text-navy-950">{row.course ? (lang === 'en' ? row.course.titleEn : row.course.titleFr) : '—'}</td>
                  <td className="px-4 py-3 uppercase text-ink-soft">{row.countryCode}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs"
                      value={row.status}
                      onChange={(e) => updateField(row.id, 'status', e.target.value)}
                    >
                      {STATUS_VALUES.map((s) => (
                        <option key={s} value={s}>{t(`enrollments.statusValues.${s}`)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs"
                      value={row.paymentStatus}
                      onChange={(e) => updateField(row.id, 'paymentStatus', e.target.value)}
                    >
                      {PAYMENT_STATUS_VALUES.map((s) => (
                        <option key={s} value={s}>{t(`enrollments.paymentStatusValues.${s}`)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const payment = row.payments[row.payments.length - 1]
                      const busy = paymentActionId === row.id
                      if (!row.paymentMethodId) return <span className="text-xs text-ink-soft">—</span>
                      if (!payment) {
                        return (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleInitiatePayment(row.id)}
                            className="text-xs font-medium text-data-blue hover:underline disabled:opacity-50"
                          >
                            {t('enrollments.payment.initiateCta')}
                          </button>
                        )
                      }
                      if (payment.status === 'PENDING') {
                        return (
                          <div className="space-y-1">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSimulatePayment(row.id, payment.id, 'PAID')}
                                className="text-xs font-medium text-success hover:underline disabled:opacity-50"
                              >
                                {t('enrollments.payment.simulatePaidCta')}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSimulatePayment(row.id, payment.id, 'FAILED')}
                                className="text-xs font-medium text-danger hover:underline disabled:opacity-50"
                              >
                                {t('enrollments.payment.simulateFailedCta')}
                              </button>
                            </div>
                            {instructionsByEnrollment[row.id] && (
                              <p className="max-w-[16rem] text-[11px] text-ink-soft">{instructionsByEnrollment[row.id]}</p>
                            )}
                          </div>
                        )
                      }
                      return (
                        <Badge tone={payment.status === 'PAID' ? 'success' : 'danger'}>
                          {t(`enrollments.payment.statusValues.${payment.status}`)}
                        </Badge>
                      )
                    })()}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{new Date(row.createdAt).toLocaleDateString(lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
