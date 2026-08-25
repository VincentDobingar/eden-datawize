import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Users, Clock, FileText, CalendarX } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/Badge'

interface DashboardData {
  totalLearners: number
  enrollmentsByStatus: { status: string; _count: number }[]
  topCourses: { course: { id: string; titleFr: string; titleEn: string; slug: string } | null; count: number }[]
  alerts: { pendingPayments: number; openCorporateQuotes: number; fullSessions: number }
  upcomingSessions: {
    id: string
    startDate: string
    course: { titleFr: string; titleEn: string; slug: string }
  }[]
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-data-blue/10 text-data-blue">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <div>
        <p className="text-2xl font-bold text-navy-950">{value}</p>
        <p className="text-xs text-ink-soft">{label}</p>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    auth.apiFetch<DashboardData>('/dashboard')
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  return (
    <>
      <Seo title={t('dashboard.meta.title')} description={t('dashboard.meta.description')} lang={lang} path={path('admin')} alternates={getAlternatePaths('admin')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('dashboard.title')}</h1>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('dashboard.error')}</p>
        </div>
      )}

      {loading && !error && <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>}

      {data && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label={t('dashboard.stats.totalLearners')} value={data.totalLearners} />
            <StatCard icon={Clock} label={t('dashboard.stats.pendingPayments')} value={data.alerts.pendingPayments} />
            <StatCard icon={FileText} label={t('dashboard.stats.openQuotes')} value={data.alerts.openCorporateQuotes} />
            <StatCard icon={CalendarX} label={t('dashboard.stats.fullSessions')} value={data.alerts.fullSessions} />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-bold text-navy-950">{t('dashboard.enrollmentsByStatus')}</h2>
              {data.enrollmentsByStatus.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">{t('dashboard.noData')}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.enrollmentsByStatus.map((row) => (
                    <li key={row.status} className="flex items-center justify-between text-sm">
                      <Badge tone="info">{t(`enrollments.statusValues.${row.status}`)}</Badge>
                      <span className="font-semibold text-navy-950">{row._count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-bold text-navy-950">{t('dashboard.topCourses')}</h2>
              {data.topCourses.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">{t('dashboard.noData')}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.topCourses.map((row, i) => (
                    <li key={row.course?.id ?? i} className="flex items-center justify-between text-sm">
                      <span className="text-navy-950">{row.course ? (lang === 'en' ? row.course.titleEn : row.course.titleFr) : '—'}</span>
                      <span className="font-semibold text-navy-950">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-bold text-navy-950">{t('dashboard.upcomingSessions')}</h2>
            {data.upcomingSessions.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">{t('dashboard.noSessions')}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {data.upcomingSessions.map((session) => (
                  <li key={session.id} className="flex items-center justify-between text-sm">
                    <span className="text-navy-950">{lang === 'en' ? session.course.titleEn : session.course.titleFr}</span>
                    <span className="text-ink-soft">{new Date(session.startDate).toLocaleDateString(lang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </>
  )
}
