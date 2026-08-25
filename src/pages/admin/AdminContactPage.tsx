import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Select } from '@/components/ui/Field'

const STATUS_VALUES = ['NEW', 'IN_PROGRESS', 'RESOLVED'] as const

interface ContactRow {
  id: string
  name: string
  email: string
  requestType: string
  subject: string
  message: string
  status: (typeof STATUS_VALUES)[number]
  createdAt: string
}

export default function AdminContactPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<ContactRow[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [updateError, setUpdateError] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<ContactRow[]>('/contact')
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
    setRows((current) => current.map((r) => (r.id === id ? { ...r, status: status as ContactRow['status'] } : r)))
    setUpdateError(false)
    try {
      await auth.apiFetch(`/contact/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    } catch {
      setRows(previous)
      setUpdateError(true)
    }
  }

  return (
    <>
      <Seo title={t('contactMessages.meta.title')} description={t('contactMessages.meta.description')} lang={lang} path={path('adminContact')} alternates={getAlternatePaths('adminContact')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('contactMessages.title')}</h1>

      <div className="mt-6 max-w-xs">
        <Select label={t('contactMessages.filters.status')} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{t('contactMessages.filters.all')}</option>
          {STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{t(`contactMessages.statusValues.${s}`)}</option>
          ))}
        </Select>
      </div>

      {(error || updateError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('contactMessages.error') : t('contactMessages.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : visibleRows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('contactMessages.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('contactMessages.table.name')}</th>
                <th className="px-4 py-3">{t('contactMessages.table.requestType')}</th>
                <th className="px-4 py-3">{t('contactMessages.table.subject')}</th>
                <th className="px-4 py-3">{t('contactMessages.table.message')}</th>
                <th className="px-4 py-3">{t('contactMessages.table.status')}</th>
                <th className="px-4 py-3">{t('contactMessages.table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-950">{row.name}</p>
                    <p className="text-xs text-ink-soft">{row.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{row.requestType}</td>
                  <td className="px-4 py-3 text-navy-950">{row.subject}</td>
                  <td className="px-4 py-3 max-w-xs truncate text-ink-soft" title={row.message}>{row.message}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs"
                      value={row.status}
                      onChange={(e) => updateStatus(row.id, e.target.value)}
                    >
                      {STATUS_VALUES.map((s) => (
                        <option key={s} value={s}>{t(`contactMessages.statusValues.${s}`)}</option>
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
