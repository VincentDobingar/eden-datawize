import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { AuthApiError } from '@/lib/authClient'
import { Container } from '@/components/ui/Container'
import { Input, Select } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { countries } from '@/data/countries'

function buildSchema(t: (key: string) => string) {
  return z
    .object({
      firstName: z.string().min(1, t('forms.required')),
      lastName: z.string().min(1, t('forms.required')),
      email: z.string().email(t('forms.invalidEmail')),
      password: z.string().min(10, t('register.passwordTooWeak')),
      confirmPassword: z.string().min(1),
      countryCode: z.string().optional(),
      preferredLanguage: z.enum(['fr', 'en']),
    })
    .refine((data) => /[a-zA-Z]/.test(data.password) && /\d/.test(data.password), {
      message: t('register.passwordTooWeak'),
      path: ['password'],
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('register.passwordMismatch'),
      path: ['confirmPassword'],
    })
}
type FormValues = {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  countryCode?: string
  preferredLanguage: 'fr' | 'en'
}

export default function RegisterPage() {
  const { t } = useTranslation(['learner', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const navigate = useNavigate()
  const auth = useAuth()
  const [emailTaken, setEmailTaken] = useState(false)
  const [submitError, setSubmitError] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(buildSchema((key) => t(key, { ns: 'common' }))),
    defaultValues: { preferredLanguage: lang },
  })

  return (
    <>
      <Seo title={t('register.meta.title')} description={t('register.meta.description')} lang={lang} path={path('register')} alternates={getAlternatePaths('register')} noIndex />

      <Container className="max-w-md py-20">
        <h1 className="text-2xl font-bold text-navy-950">{t('register.title')}</h1>
        <form
          className="mt-6 space-y-5"
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setEmailTaken(false)
            setSubmitError(false)
            try {
              const { confirmPassword: _confirmPassword, ...payload } = values
              await auth.register(payload)
              navigate(path('learnerDashboard'))
            } catch (err) {
              if (err instanceof AuthApiError && err.status === 409) {
                setEmailTaken(true)
              } else {
                setSubmitError(true)
              }
            }
          })}
        >
          {emailTaken && (
            <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p>{t('register.emailTaken')}</p>
            </div>
          )}
          {submitError && (
            <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p>{t('register.error')}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Input label={t('register.firstName')} required {...register('firstName')} error={errors.firstName?.message} />
            <Input label={t('register.lastName')} required {...register('lastName')} error={errors.lastName?.message} />
          </div>
          <Input type="email" label={t('register.email')} required {...register('email')} error={errors.email?.message} />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="password"
              label={t('register.password')}
              hint={t('register.passwordHint')}
              required
              {...register('password')}
              error={errors.password?.message}
            />
            <Input type="password" label={t('register.confirmPassword')} required {...register('confirmPassword')} error={errors.confirmPassword?.message} />
          </div>
          <Select label={t('register.country')} placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('countryCode')}>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{t(`countries.${c.code}`, { ns: 'common' })}</option>
            ))}
          </Select>
          <Select label={t('register.preferredLanguage')} {...register('preferredLanguage')}>
            <option value="fr">{t('language.fr', { ns: 'common' })}</option>
            <option value="en">{t('language.en', { ns: 'common' })}</option>
          </Select>
          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>{t('register.submit')}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-ink-soft">
          {t('register.haveAccount')}{' '}
          <Link to={path('login')} className="font-semibold text-data-blue hover:underline">{t('register.login')}</Link>
        </p>
      </Container>
    </>
  )
}
