import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'
import { Input } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'

function buildSchema(t: (key: string) => string) {
  return z
    .object({
      password: z.string().min(10, t('resetPassword.passwordTooWeak')),
      confirmPassword: z.string().min(1),
    })
    .refine((data) => /[a-zA-Z]/.test(data.password) && /\d/.test(data.password), {
      message: t('resetPassword.passwordTooWeak'),
      path: ['password'],
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('resetPassword.passwordMismatch'),
      path: ['confirmPassword'],
    })
}
type FormValues = { password: string; confirmPassword: string }

export default function ResetPasswordPage() {
  const { t } = useTranslation(['learner', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const auth = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(buildSchema(t)),
  })

  return (
    <>
      <Seo title={t('resetPassword.meta.title')} description={t('resetPassword.meta.description')} lang={lang} path={path('resetPassword')} alternates={getAlternatePaths('resetPassword')} noIndex />

      <Container className="max-w-md py-20">
        <h1 className="text-2xl font-bold text-navy-950">{t('resetPassword.title')}</h1>

        {!token ? (
          <div className="mt-6 rounded-2xl border border-danger/30 bg-danger/5 p-8 text-center">
            <XCircle className="mx-auto h-8 w-8 text-danger" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('resetPassword.invalidLinkTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('resetPassword.invalidLinkBody')}</p>
            <Link to={path('forgotPassword')} className="mt-4 inline-block font-semibold text-data-blue hover:underline">
              {t('resetPassword.requestNewLink')}
            </Link>
          </div>
        ) : submitted ? (
          <div className="mt-6 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('resetPassword.successTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('resetPassword.successBody')}</p>
            <Link to={path('login')} className="mt-4 inline-block font-semibold text-data-blue hover:underline">
              {t('resetPassword.goToLogin')}
            </Link>
          </div>
        ) : (
          <form
            className="mt-6 space-y-5"
            noValidate
            onSubmit={handleSubmit(async (values) => {
              setSubmitError(false)
              try {
                await auth.confirmPasswordReset(token, values.password)
                setSubmitted(true)
              } catch {
                setSubmitError(true)
              }
            })}
          >
            {submitError && (
              <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{t('resetPassword.error')}</p>
              </div>
            )}
            <Input
              type="password"
              label={t('resetPassword.password')}
              hint={t('resetPassword.passwordHint')}
              required
              {...register('password')}
              error={errors.password?.message}
            />
            <Input
              type="password"
              label={t('resetPassword.confirmPassword')}
              required
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>{t('resetPassword.submit')}</Button>
          </form>
        )}
      </Container>
    </>
  )
}
