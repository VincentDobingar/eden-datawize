import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  TrendingUp, FileText, ClipboardList, HelpCircle, Award,
  Receipt, CreditCard, Bell, LifeBuoy, Video, AlertCircle, ShieldAlert, MailWarning, X,
} from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/hooks/useAuth'

const SECTION_ICONS = {
  progress: TrendingUp, materials: FileText, assignments: ClipboardList, quizzes: HelpCircle,
  results: Award, certificates: Award, invoices: Receipt, payments: CreditCard, notifications: Bell, support: LifeBuoy,
} as const

const STATUS_TONE = {
  PENDING: 'warning', CONFIRMED: 'success', WAITLISTED: 'info', CANCELLED: 'danger',
} as const

const PAYMENT_STATUS_TONE = {
  PENDING: 'warning', PAID: 'success', FAILED: 'danger', REFUNDED: 'info', MANUAL: 'neutral',
} as const

interface MyEnrollment {
  id: string
  reference: string
  status: keyof typeof STATUS_TONE
  paymentStatus: keyof typeof PAYMENT_STATUS_TONE
  createdAt: string
  course: { slug: string; titleFr: string; titleEn: string } | null
  session: { startDate: string; city: string | null; countryCode: string | null } | null
}

export default function DashboardPage() {
  const { t } = useTranslation(['learner', 'admin', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [enrollments, setEnrollments] = useState<MyEnrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [verifyBannerDismissed, setVerifyBannerDismissed] = useState(false)
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const load = useCallback(() => {
    if (!auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<MyEnrollment[]>('/enrollments/me')
      .then(setEnrollments)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user])

  useEffect(() => {
    load()
  }, [load])

  if (auth.isLoading) {
    return (
      <Container className="py-24 text-center text-sm text-ink-soft">
        {t('guard.loading')}
      </Container>
    )
  }

  if (!auth.user) {
    return (
      <Container className="max-w-md py-24 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-data-blue" aria-hidden />
        <p className="mt-4 text-sm text-ink-soft">{t('guard.forbiddenBody')}</p>
        <Button to={path('login')} className="mt-6">{t('guard.loginCta')}</Button>
      </Container>
    )
  }

  return (
    <>
      <Seo title={t('dashboard.meta.title')} description={t('dashboard.meta.description')} lang={lang} path={path('learnerDashboard')} alternates={getAlternatePaths('learnerDashboard')} noIndex />

      <section className="bg-navy-950 py-14">
        <Container>
          <h1 className="text-3xl font-extrabold text-white">{t('dashboard.greeting', { name: auth.user.firstName })}</h1>
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-white/10 px-4 py-3 text-sm text-white/80">
            <Video className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-light" aria-hidden />
            {t('dashboard.welcomeNotice')}
          </p>
        </Container>
      </section>

      <Container className="py-14">
        {!auth.user.emailVerified && !verifyBannerDismissed && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/5 px-4 py-3 text-sm">
            <MailWarning className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5a12]" aria-hidden />
            <div className="flex-1">
              <p className="text-navy-950">{t('dashboard.verifyBanner.message')}</p>
              {resendState === 'sent' ? (
                <p className="mt-1 text-xs text-success">{t('dashboard.verifyBanner.resendSuccess')}</p>
              ) : resendState === 'error' ? (
                <p className="mt-1 text-xs text-danger">{t('dashboard.verifyBanner.resendError')}</p>
              ) : (
                <button
                  type="button"
                  className="mt-1 font-semibold text-data-blue hover:underline disabled:opacity-50"
                  disabled={resendState === 'sending'}
                  onClick={async () => {
                    setResendState('sending')
                    try {
                      await auth.apiFetch('/auth/resend-verification', { method: 'POST' })
                      setResendState('sent')
                    } catch {
                      setResendState('error')
                    }
                  }}
                >
                  {t('dashboard.verifyBanner.resendCta')}
                </button>
              )}
            </div>
            <button type="button" aria-label={t('dashboard.verifyBanner.dismiss')} onClick={() => setVerifyBannerDismissed(true)}>
              <X className="h-4 w-4 text-ink-soft" aria-hidden />
            </button>
          </div>
        )}

        <h2 className="text-xl font-bold text-navy-950">{t('dashboard.myEnrollments.title')}</h2>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>{t('dashboard.myEnrollments.error')}</p>
          </div>
        )}

        {loading ? (
          <p className="mt-4 text-sm text-ink-soft">{t('guard.loading')}</p>
        ) : enrollments.length === 0 && !error ? (
          <div className="mt-4 rounded-2xl border border-line bg-white p-6">
            <p className="text-sm text-ink-soft">{t('dashboard.myEnrollments.empty')}</p>
            <Button to={path('courses')} variant="secondary" size="sm" className="mt-4">
              {t('dashboard.myEnrollments.browseCourses')}
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {enrollments.map((enrollment) => (
              <div key={enrollment.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-navy-950">
                    {enrollment.course ? (lang === 'en' ? enrollment.course.titleEn : enrollment.course.titleFr) : '—'}
                  </p>
                  <Badge tone={STATUS_TONE[enrollment.status]}>{t(`enrollments.statusValues.${enrollment.status}`, { ns: 'admin' })}</Badge>
                </div>
                <p className="mt-1 font-mono text-xs text-ink-soft">{t('dashboard.myEnrollments.reference')}: {enrollment.reference}</p>
                {enrollment.session && (
                  <p className="mt-2 text-sm text-ink-soft">
                    {new Date(enrollment.session.startDate).toLocaleDateString(lang)}
                    {enrollment.session.city ? ` · ${enrollment.session.city}` : ''}
                  </p>
                )}
                <div className="mt-3">
                  <Badge tone={PAYMENT_STATUS_TONE[enrollment.paymentStatus]}>
                    {t(`enrollments.paymentStatusValues.${enrollment.paymentStatus}`, { ns: 'admin' })}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {(Object.keys(SECTION_ICONS) as (keyof typeof SECTION_ICONS)[]).map((key) => {
            const Icon = SECTION_ICONS[key]
            return (
              <div key={key} className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-white p-5 opacity-70">
                <Icon className="h-5 w-5 text-data-blue" aria-hidden />
                <span className="text-sm font-semibold text-navy-950">{t(`dashboard.sections.${key}`)}</span>
                <span className="text-xs text-ink-soft">{t('dashboard.comingSoonTitle')}</span>
              </div>
            )
          })}
        </div>
      </Container>
    </>
  )
}
