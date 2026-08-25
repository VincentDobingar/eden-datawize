import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth, ADMIN_PORTAL_ROLES } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'
import { Input } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})
type FormValues = z.infer<typeof schema>

const twoFactorSchema = z.object({
  code: z.string().min(6).max(9),
})
type TwoFactorFormValues = z.infer<typeof twoFactorSchema>

export default function LoginPage() {
  const { t } = useTranslation(['learner', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const auth = useAuth()
  const [loginError, setLoginError] = useState(false)
  const [challengeToken, setChallengeToken] = useState<string | null>(null)
  const [twoFactorError, setTwoFactorError] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })
  const twoFactorForm = useForm<TwoFactorFormValues>({ resolver: zodResolver(twoFactorSchema) })

  function redirectAfterLogin(role: string) {
    const redirectTo = searchParams.get('redirect')
    if (redirectTo) {
      navigate(redirectTo)
    } else if (ADMIN_PORTAL_ROLES.includes(role)) {
      navigate(path('admin'))
    } else {
      navigate(path('learnerDashboard'))
    }
  }

  if (challengeToken) {
    return (
      <>
        <Seo title={t('login.meta.title')} description={t('login.meta.description')} lang={lang} path={path('login')} alternates={getAlternatePaths('login')} noIndex />
        <Container className="max-w-md py-20">
          <h1 className="text-2xl font-bold text-navy-950">{t('login.twoFactor.title')}</h1>
          <p className="mt-2 text-sm text-ink-soft">{t('login.twoFactor.description')}</p>
          <form
            className="mt-6 space-y-5"
            noValidate
            onSubmit={twoFactorForm.handleSubmit(async (values) => {
              setTwoFactorError(false)
              try {
                const user = await auth.verifyTwoFactorLogin(challengeToken, values.code)
                redirectAfterLogin(user.role)
              } catch {
                setTwoFactorError(true)
              }
            })}
          >
            {twoFactorError && (
              <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{t('login.twoFactor.error')}</p>
              </div>
            )}
            <Input
              label={t('login.twoFactor.code')}
              required
              autoFocus
              {...twoFactorForm.register('code')}
              error={twoFactorForm.formState.errors.code && t('forms.required', { ns: 'common' })}
            />
            <Button type="submit" className="w-full" size="lg" disabled={twoFactorForm.formState.isSubmitting}>
              {t('login.twoFactor.submit')}
            </Button>
          </form>
          <button
            type="button"
            className="mt-6 block w-full text-center text-sm font-medium text-data-blue hover:underline"
            onClick={() => setChallengeToken(null)}
          >
            {t('login.twoFactor.backToLogin')}
          </button>
        </Container>
      </>
    )
  }

  return (
    <>
      <Seo title={t('login.meta.title')} description={t('login.meta.description')} lang={lang} path={path('login')} alternates={getAlternatePaths('login')} noIndex />

      <Container className="max-w-md py-20">
        <h1 className="text-2xl font-bold text-navy-950">{t('login.title')}</h1>
        <form
          className="mt-6 space-y-5"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setLoginError(false)
            try {
              const result = await auth.login(values.email, values.password)
              if ('twoFactorRequired' in result) {
                setChallengeToken(result.challengeToken)
                return
              }
              redirectAfterLogin(result.role)
            } catch {
              setLoginError(true)
            }
          })}
        >
          {loginError && (
            <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p>{t('login.error')}</p>
            </div>
          )}
          <Input type="email" label={t('login.email')} required {...register('email')} error={errors.email && t('forms.invalidEmail', { ns: 'common' })} />
          <Input type="password" label={t('login.password')} required {...register('password')} error={errors.password && t('forms.required', { ns: 'common' })} />
          <div className="flex items-center justify-between text-sm">
            <Link to={path('forgotPassword')} className="font-medium text-data-blue hover:underline">{t('login.forgotPassword')}</Link>
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>{t('login.submit')}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-soft">
          {t('login.noAccount')}{' '}
          <Link to={path('register')} className="font-semibold text-data-blue hover:underline">{t('login.createAccount')}</Link>
        </p>
      </Container>
    </>
  )
}
