import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Input, Select, Textarea, Checkbox } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { courses } from '@/data/courses'
import { countries } from '@/data/countries'
import { getPaymentMethodsForCountry } from '@/data/paymentMethods'
import { submitForm } from '@/lib/api'
import { cn } from '@/lib/utils'

const schema = z.object({
  courseSlug: z.string().min(1),
  format: z.string().min(1),
  language: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.string().optional(),
  email: z.string().email(),
  country: z.string().min(1),
  phone: z.string().min(3),
  city: z.string().min(1),
  profession: z.string().min(1),
  organization: z.string().optional(),
  sector: z.string().optional(),
  experienceLevel: z.string().min(1),
  goals: z.string().min(5),
  participationMode: z.string().min(1),
  billingName: z.string().min(1),
  billingAddress: z.string().min(1),
  paymentMethod: z.string().min(1),
  acceptTerms: z.literal(true),
  acceptEnrollmentTerms: z.literal(true),
})
type FormValues = z.infer<typeof schema>

const STEP_FIELDS: (keyof FormValues)[][] = [
  ['courseSlug', 'format', 'language'],
  ['firstName', 'lastName', 'email', 'country', 'phone', 'city'],
  ['profession', 'experienceLevel', 'goals'],
  ['participationMode', 'billingName', 'billingAddress', 'paymentMethod'],
  ['acceptTerms', 'acceptEnrollmentTerms'],
]

export default function EnrollPage() {
  const { t } = useTranslation(['enroll', 'common', 'courses'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [searchParams] = useSearchParams()
  const [step, setStep] = useState(0)
  const [reference, setReference] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState(false)

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { format: 'virtual', language: lang } })

  useEffect(() => {
    const preselected = searchParams.get('course')
    if (preselected && courses.some((c) => c.slug === preselected)) {
      setValue('courseSlug', preselected)
    }
  }, [searchParams, setValue])

  const selectedCountry = watch('country')
  const paymentMethods = selectedCountry ? getPaymentMethodsForCountry(selectedCountry) : []

  const stepLabels = [t('steps.course'), t('steps.profile'), t('steps.context'), t('steps.payment'), t('steps.summary')]

  async function goNext() {
    const valid = await trigger(STEP_FIELDS[step])
    if (valid) setStep((s) => Math.min(s + 1, STEP_FIELDS.length - 1))
  }

  if (reference) {
    return (
      <Container className="flex flex-col items-center py-24 text-center">
        <CheckCircle2 className="h-12 w-12 text-success" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-navy-950">{t('success.title')}</h1>
        <p className="mt-2 max-w-md text-ink-soft">{t('success.body')}</p>
        <p className="mt-4 text-sm text-ink-soft">
          {t('success.reference')}: <span className="font-mono font-semibold text-navy-950">{reference}</span>
        </p>
        <Button to={path('home')} className="mt-8">{t('success.backHome')}</Button>
      </Container>
    )
  }

  const selectedCourse = courses.find((c) => c.slug === watch('courseSlug'))

  return (
    <>
      <Seo title={t('meta.title')} description={t('meta.description')} lang={lang} path={path('enroll')} alternates={getAlternatePaths('enroll')} />

      <section className="bg-navy-950 py-14">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="max-w-2xl py-12">
        <ol className="mb-10 flex items-center justify-between">
          {stepLabels.map((label, i) => (
            <li key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                    i < step ? 'bg-success text-white' : i === step ? 'bg-navy-950 text-white' : 'bg-line text-ink-soft',
                  )}
                >
                  {i < step ? '✓' : i + 1}
                </span>
                <span className="hidden text-[11px] font-medium text-ink-soft sm:block">{label}</span>
              </div>
              {i < stepLabels.length - 1 && <div className={cn('mx-2 h-px flex-1', i < step ? 'bg-success' : 'bg-line')} />}
            </li>
          ))}
        </ol>

        <form
          noValidate
          onSubmit={handleSubmit(async (values) => {
            setSubmitError(false)
            const result = await submitForm('enrollment', values)
            if (result.success) {
              setReference(result.reference ?? 'ENR-000000')
            } else {
              setSubmitError(true)
            }
          })}
        >
          {submitError && (
            <div className="mb-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <div>
                <p className="font-semibold">{t('forms.errorTitle', { ns: 'common' })}</p>
                <p className="text-xs">{t('forms.errorBody', { ns: 'common' })}</p>
              </div>
            </div>
          )}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-navy-950">{t('step1.title')}</h2>
              <Select label={t('step1.course')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('courseSlug')} error={errors.courseSlug && t('forms.required', { ns: 'common' })}>
                {courses.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.title[lang]}</option>
                ))}
              </Select>
              {selectedCourse && (
                <p className="rounded-lg bg-surface px-4 py-3 text-xs text-ink-soft">{selectedCourse.summary[lang]}</p>
              )}
              <Select label={t('step1.format')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('format')} error={errors.format && t('forms.required', { ns: 'common' })}>
                {['inPerson', 'virtual', 'elearning', 'hybrid'].map((f) => (
                  <option key={f} value={f}>{t(`format.${f}`, { ns: 'common' })}</option>
                ))}
              </Select>
              <Select label={t('step1.language')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('language')} error={errors.language && t('forms.required', { ns: 'common' })}>
                <option value="fr">{t('language.fr', { ns: 'common' })}</option>
                <option value="en">{t('language.en', { ns: 'common' })}</option>
              </Select>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <h2 className="text-lg font-bold text-navy-950 sm:col-span-2">{t('step2.title')}</h2>
              <Input label={t('step2.firstName')} required {...register('firstName')} error={errors.firstName && t('forms.required', { ns: 'common' })} />
              <Input label={t('step2.lastName')} required {...register('lastName')} error={errors.lastName && t('forms.required', { ns: 'common' })} />
              <Input label={t('step2.gender')} {...register('gender')} />
              <Input type="email" label={t('step2.email')} required {...register('email')} error={errors.email && t('forms.invalidEmail', { ns: 'common' })} />
              <Select label={t('step2.country')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('country')} error={errors.country && t('forms.required', { ns: 'common' })}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{t(`countries.${c.code}`, { ns: 'common' })} ({c.dialCode})</option>
                ))}
              </Select>
              <Input type="tel" label={t('step2.phone')} required {...register('phone')} error={errors.phone && t('forms.required', { ns: 'common' })} />
              <Input label={t('step2.city')} required {...register('city')} error={errors.city && t('forms.required', { ns: 'common' })} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-navy-950">{t('step3.title')}</h2>
              <Input label={t('step3.profession')} required {...register('profession')} error={errors.profession && t('forms.required', { ns: 'common' })} />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input label={t('step3.organization')} {...register('organization')} />
                <Input label={t('step3.sector')} {...register('sector')} />
              </div>
              <Select label={t('step3.experienceLevel')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('experienceLevel')} error={errors.experienceLevel && t('forms.required', { ns: 'common' })}>
                {['beginner', 'intermediate', 'advanced'].map((l) => (
                  <option key={l} value={l}>{t(`level.${l}`, { ns: 'common' })}</option>
                ))}
              </Select>
              <Textarea label={t('step3.goals')} required rows={4} {...register('goals')} error={errors.goals && t('forms.required', { ns: 'common' })} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-navy-950">{t('step4.title')}</h2>
              <Select label={t('step4.participationMode')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('participationMode')} error={errors.participationMode && t('forms.required', { ns: 'common' })}>
                {['individual', 'sponsored'].map((m) => (
                  <option key={m} value={m}>{t(`step4.participationModeOptions.${m}`)}</option>
                ))}
              </Select>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input label={t('step4.billingName')} required {...register('billingName')} error={errors.billingName && t('forms.required', { ns: 'common' })} />
                <Input label={t('step4.billingAddress')} required {...register('billingAddress')} error={errors.billingAddress && t('forms.required', { ns: 'common' })} />
              </div>
              <Select
                label={t('step4.paymentMethod')}
                required
                placeholder={selectedCountry ? t('forms.selectPlaceholder', { ns: 'common' }) : t('step2.country')}
                disabled={!selectedCountry}
                {...register('paymentMethod')}
                error={errors.paymentMethod && t('forms.required', { ns: 'common' })}
              >
                {paymentMethods.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}{m.status === 'pendingIntegration' ? ` — ${t('status.comingSoon', { ns: 'common' })}` : ''}
                  </option>
                ))}
              </Select>
              {watch('paymentMethod') && paymentMethods.find((m) => m.id === watch('paymentMethod'))?.status === 'pendingIntegration' && (
                <p className="rounded-lg bg-warning/10 px-4 py-3 text-xs text-[#8a5a12]">{t('step4.paymentPending')}</p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-navy-950">{t('step5.title')}</h2>
              <p className="text-sm text-ink-soft">{t('step5.reviewInfo')}</p>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-2xl border border-line bg-surface p-5 text-sm sm:grid-cols-2">
                <div><dt className="text-ink-soft">{t('step1.course')}</dt><dd className="font-medium text-navy-950">{selectedCourse?.title[lang] ?? '—'}</dd></div>
                <div><dt className="text-ink-soft">{t('step2.firstName')} {t('step2.lastName')}</dt><dd className="font-medium text-navy-950">{getValues('firstName')} {getValues('lastName')}</dd></div>
                <div><dt className="text-ink-soft">{t('step2.email')}</dt><dd className="font-medium text-navy-950">{getValues('email')}</dd></div>
                <div><dt className="text-ink-soft">{t('step2.phone')}</dt><dd className="font-medium text-navy-950">{getValues('phone')}</dd></div>
              </dl>
              <Checkbox label={t('step5.acceptTerms')} {...register('acceptTerms')} error={errors.acceptTerms && t('forms.required', { ns: 'common' })} />
              <Checkbox label={t('step5.acceptEnrollmentTerms')} {...register('acceptEnrollmentTerms')} error={errors.acceptEnrollmentTerms && t('forms.required', { ns: 'common' })} />
            </div>
          )}

          <div className="mt-8 flex justify-between border-t border-line pt-6">
            <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>
              {t('buttons.back', { ns: 'common' })}
            </Button>
            {step < STEP_FIELDS.length - 1 ? (
              <Button type="button" onClick={goNext}>
                {t('buttons.continue', { ns: 'common' })}
              </Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>
                {t('step5.confirm')}
              </Button>
            )}
          </div>
        </form>
      </Container>
    </>
  )
}
