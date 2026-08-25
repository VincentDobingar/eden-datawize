import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Select } from '@/components/ui/Field'

const STATUS_VALUES = ['NEW', 'CONTACTED', 'QUOTED', 'WON', 'LOST'] as const

interface QuoteRow {
  id: string
  organizationName: string
  contactName: string
  email: string
  phone: string
  countryCode: string
  participants: number
  format: string
  need: string
  status: (typeof STATUS_VALUES)[number]
  createdAt: string
}

export default function AdminQuotesPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<QuoteRow[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [updateError, setUpdateError] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<QuoteRow[]>('/corporate-quotes')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  const visibleRows = useMemo(
    () => (statusFilter ? rows.filter((r) => r.status === statusFilter) : rows),
    [rows, statusFilter],
  )

  async function updateStatus(id: string, status: string) {
    const previous = rows
    setRows((current) => current.map((r) => (r.id === id ? { ...r, status: status as QuoteRow['status'] } : r)))
    setUpdateError(false)
    try {
      await auth.apiFetch(`/corporate-quotes/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    } catch {
      setRows(previous)
      setUpdateError(true)
    }
  }

  return (
    <>
      <Seo title={t('quotes.meta.title')} description={t('quotes.meta.description')} lang={lang} path={path('adminQuotes')} alternates={getAlternatePaths('adminQuotes')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('quotes.title')}</h1>

      <div className="mt-6 max-w-xs">
        <Select label={t('quotes.filters.status')} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{t('quotes.filters.all')}</option>
          {STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{t(`quotes.statusValues.${s}`)}</option>
          ))}
        </Select>
      </div>

      {(error || updateError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('quotes.error') : t('quotes.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : visibleRows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('quotes.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('quotes.table.organization')}</th>
                <th className="px-4 py-3">{t('quotes.table.contact')}</th>
                <th className="px-4 py-3">{t('quotes.table.country')}</th>
                <th className="px-4 py-3">{t('quotes.table.participants')}</th>
                <th className="px-4 py-3">{t('quotes.table.need')}</th>
                <th className="px-4 py-3">{t('quotes.table.status')}</th>
                <th className="px-4 py-3">{t('quotes.table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-950">{row.organizationName}</td>
                  <td className="px-4 py-3">
                    <p className="text-navy-950">{row.contactName}</p>
                    <p className="text-xs text-ink-soft">{row.email}</p>
                  </td>
                  <td className="px-4 py-3 uppercase text-ink-soft">{row.countryCode}</td>
                  <td className="px-4 py-3 text-ink-soft">{row.participants}</td>
                  <td className="px-4 py-3 max-w-xs truncate text-ink-soft" title={row.need}>{row.need}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs"
                      value={row.status}
                      onChange={(e) => updateStatus(row.id, e.target.value)}
                    >
                      {STATUS_VALUES.map((s) => (
                        <option key={s} value={s}>{t(`quotes.statusValues.${s}`)}</option>
                      ))}
                    </select>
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
