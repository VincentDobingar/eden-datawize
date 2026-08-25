import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface ResourceRow {
  slug: string
  titleFr: string
  titleEn: string
  category: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  publishedAt: string | null
}

export default function AdminResourcesPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<ResourceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [deleteError, setDeleteError] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<ResourceRow[]>('/resources')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete(slug: string) {
    if (!window.confirm(t('resources.deleteConfirm'))) return
    setDeleteError(false)
    try {
      await auth.apiFetch(`/resources/${slug}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.slug !== slug))
    } catch {
      setDeleteError(true)
    }
  }

  return (
    <>
      <Seo title={t('resources.meta.title')} description={t('resources.meta.description')} lang={lang} path={path('adminResources')} alternates={getAlternatePaths('adminResources')} noIndex />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-950">{t('resources.title')}</h1>
        <Button to={path('adminResourceNew')} size="sm" icon={<Plus className="h-4 w-4" />}>{t('resources.newCta')}</Button>
      </div>

      {(error || deleteError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('resources.error') : t('resources.deleteError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : rows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('resources.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('resources.table.title')}</th>
                <th className="px-4 py-3">{t('resources.table.category')}</th>
                <th className="px-4 py-3">{t('resources.table.status')}</th>
                <th className="px-4 py-3">{t('resources.table.publishedAt')}</th>
                <th className="px-4 py-3">{t('courses.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-950">{lang === 'en' ? row.titleEn : row.titleFr}</td>
                  <td className="px-4 py-3 text-ink-soft">{t(`resources.categoryValues.${row.category}`)}</td>
                  <td className="px-4 py-3"><Badge tone="info">{t(`contentStatusValues.${row.status}`)}</Badge></td>
                  <td className="px-4 py-3 text-ink-soft">{row.publishedAt ? new Date(row.publishedAt).toLocaleDateString(lang) : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Button to={path('adminResourceEdit', { slug: row.slug })} variant="ghost" size="sm">{t('resources.editCta')}</Button>
                      <button type="button" className="text-sm font-medium text-danger hover:underline" onClick={() => handleDelete(row.slug)}>
                        {t('resources.deleteCta')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
