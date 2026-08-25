import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/Badge'

interface SubscriberRow {
  id: string
  email: string
  firstName: string | null
  status: 'SUBSCRIBED' | 'UNSUBSCRIBED'
  createdAt: string
}

export default function AdminNewsletterPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<SubscriberRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<SubscriberRow[]>('/newsletter')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <Seo title={t('newsletter.meta.title')} description={t('newsletter.meta.description')} lang={lang} path={path('adminNewsletter')} alternates={getAlternatePaths('adminNewsletter')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('newsletter.title')}</h1>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('newsletter.error')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : rows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('newsletter.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('newsletter.table.email')}</th>
                <th className="px-4 py-3">{t('newsletter.table.firstName')}</th>
                <th className="px-4 py-3">{t('newsletter.table.status')}</th>
                <th className="px-4 py-3">{t('newsletter.table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-950">{row.email}</td>
                  <td className="px-4 py-3 text-ink-soft">{row.firstName ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={row.status === 'SUBSCRIBED' ? 'success' : 'neutral'}>{t(`newsletter.statusValues.${row.status}`)}</Badge>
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
