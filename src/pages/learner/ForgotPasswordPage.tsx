import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'
import { Input } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'

const schema = z.object({ email: z.string().email() })
type FormValues = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const { t } = useTranslation(['learner', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })

  return (
    <>
      <Seo title={t('forgotPassword.meta.title')} description={t('forgotPassword.meta.description')} lang={lang} path={path('forgotPassword')} alternates={getAlternatePaths('forgotPassword')} noIndex />

      <Container className="max-w-md py-20">
        <h1 className="text-2xl font-bold text-navy-950">{t('forgotPassword.title')}</h1>

        {submitted ? (
          <div className="mt-6 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden />
            <p className="mt-3 font-semibold text-navy-950">{t('forgotPassword.successTitle')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('forgotPassword.successBody')}</p>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-ink-soft">{t('forgotPassword.description')}</p>
            <form
              className="mt-6 space-y-5"
              noValidate
              onSubmit={handleSubmit(async (values) => {
                setSubmitError(false)
                try {
                  await auth.requestPasswordReset(values.email)
                  setSubmitted(true)
                } catch {
                  setSubmitError(true)
                }
              })}
            >
              {submitError && (
                <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <p>{t('forgotPassword.error')}</p>
                </div>
              )}
              <Input type="email" label={t('forgotPassword.email')} required {...register('email')} error={errors.email && t('forms.invalidEmail', { ns: 'common' })} />
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>{t('forgotPassword.submit')}</Button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link to={path('login')} className="font-semibold text-data-blue hover:underline">{t('forgotPassword.backToLogin')}</Link>
        </p>
      </Container>
    </>
  )
}
