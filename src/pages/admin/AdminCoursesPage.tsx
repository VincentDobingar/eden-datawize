import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Star, Plus } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface CourseRow {
  slug: string
  titleFr: string
  titleEn: string
  category: string
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ALL_LEVELS'
  status: 'OPEN_ENROLLMENT' | 'COMING_SOON' | 'FULL' | 'WAITLIST' | 'ON_DEMAND' | 'ARCHIVED'
  featured: boolean
}

export default function AdminCoursesPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<CourseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [deleteError, setDeleteError] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<CourseRow[]>('/courses')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete(slug: string) {
    if (!window.confirm(t('courses.deleteConfirm'))) return
    setDeleteError(false)
    try {
      await auth.apiFetch(`/courses/${slug}`, { method: 'DELETE' })
      setRows((current) => current.filter((c) => c.slug !== slug))
    } catch {
      setDeleteError(true)
    }
  }

  return (
    <>
      <Seo title={t('courses.meta.title')} description={t('courses.meta.description')} lang={lang} path={path('adminCourses')} alternates={getAlternatePaths('adminCourses')} noIndex />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-950">{t('courses.title')}</h1>
        <Button to={path('adminCourseNew')} size="sm" icon={<Plus className="h-4 w-4" />}>{t('courses.newCta')}</Button>
      </div>

      {(error || deleteError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('courses.error') : t('courses.deleteError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : rows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('courses.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('courses.table.title')}</th>
                <th className="px-4 py-3">{t('courses.table.category')}</th>
                <th className="px-4 py-3">{t('courses.table.level')}</th>
                <th className="px-4 py-3">{t('courses.table.status')}</th>
                <th className="px-4 py-3">{t('courses.table.featured')}</th>
                <th className="px-4 py-3">{t('courses.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium text-navy-950">{lang === 'en' ? row.titleEn : row.titleFr}</td>
                  <td className="px-4 py-3 text-ink-soft">{row.category}</td>
                  <td className="px-4 py-3"><Badge tone="neutral">{t(`courses.levelValues.${row.level}`)}</Badge></td>
                  <td className="px-4 py-3"><Badge tone="info">{t(`courses.statusValues.${row.status}`)}</Badge></td>
                  <td className="px-4 py-3">{row.featured && <Star className="h-4 w-4 text-warning" aria-hidden />}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Button to={path('adminCourseEdit', { slug: row.slug })} variant="ghost" size="sm">{t('courses.editCta')}</Button>
                      <button type="button" className="text-sm font-medium text-danger hover:underline" onClick={() => handleDelete(row.slug)}>
                        {t('courses.deleteCta')}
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
