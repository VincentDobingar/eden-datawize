import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'

type Status = 'verifying' | 'success' | 'error'

export default function VerifyEmailPage() {
  const { t } = useTranslation(['learner', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const auth = useAuth()
  const [status, setStatus] = useState<Status>('verifying')

  useEffect(() => {
    if (!token) return
    auth.confirmEmailVerification(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  return (
    <>
      <Seo title={t('verifyEmail.meta.title')} description={t('verifyEmail.meta.description')} lang={lang} path={path('verifyEmail')} alternates={getAlternatePaths('verifyEmail')} noIndex />

      <Container className="max-w-md py-20">
        <h1 className="text-2xl font-bold text-navy-950">{t('verifyEmail.title')}</h1>

        {!token ? (
          <div className="mt-6 rounded-2xl border border-danger/30 bg-danger/5 p-8 text-center">
            <XCircle className="mx-auto h-8 w-8 text-danger" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('verifyEmail.invalidLinkTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('verifyEmail.invalidLinkBody')}</p>
          </div>
        ) : status === 'verifying' ? (
          <div className="mt-6 rounded-2xl border border-line bg-white p-8 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-data-blue" aria-hidden />
            <p className="mt-3 text-sm text-ink-soft">{t('verifyEmail.verifying')}</p>
          </div>
        ) : status === 'success' ? (
          <div className="mt-6 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('verifyEmail.successTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('verifyEmail.successBody')}</p>
            <Link to={path('learnerDashboard')} className="mt-4 inline-block font-semibold text-data-blue hover:underline">
              {t('verifyEmail.goToDashboard')}
            </Link>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-danger/30 bg-danger/5 p-8 text-center">
            <XCircle className="mx-auto h-8 w-8 text-danger" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('verifyEmail.errorTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('verifyEmail.errorBody')}</p>
          </div>
        )}
      </Container>
    </>
  )
}
