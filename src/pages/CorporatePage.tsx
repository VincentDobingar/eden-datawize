import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, AlertCircle, Users, BarChart2, ShieldCheck, Repeat, TrendingUp, Database, Gauge, LineChart, ClipboardCheck, Compass, HeartHandshake, UserCheck } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Input, Select, Textarea, Checkbox } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { countries } from '@/data/countries'
import { submitForm } from '@/lib/api'
import { getStockPhoto } from '@/data/stockPhotos'

const AUDIENCE_ICONS = ['companies', 'ngos', 'public', 'education', 'international'] as const
const OFFERING_ICONS = {
  custom: Compass, intraCompany: Users, upskilling: TrendingUp, analytics: BarChart2, powerbi: Gauge,
  dashboards: LineChart, bi: Database, dataQuality: ShieldCheck, automation: Repeat, statistics: BarChart2,
  meal: ClipboardCheck, evaluation: ClipboardCheck, strategy: Compass, teamSupport: HeartHandshake, coaching: UserCheck,
} as const

const schema = z.object({
  organizationName: z.string().min(1),
  country: z.string().min(1),
  city: z.string().min(1),
  sector: z.string().min(1),
  contactName: z.string().min(1),
  position: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(3),
  need: z.string().min(10),
  participants: z.coerce.number().min(1),
  format: z.string().min(1),
  language: z.string().min(1),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  comments: z.string().optional(),
  consent: z.literal(true),
})
type FormValues = z.input<typeof schema>

export default function CorporatePage() {
  const { t } = useTranslation(['corporate', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })
  const photo = getStockPhoto(30689114)

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('corporate')}
        alternates={getAlternatePaths('corporate')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="relative overflow-hidden bg-navy-950 py-16">
        <img src={photo.url} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-brand-gradient opacity-90" />
        <Container className="relative">
          <h1 className="max-w-2xl text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <section className="border-b border-line bg-white py-12">
        <Container>
          <p className="text-center text-xs font-bold uppercase tracking-wide text-ink-soft">{t('audiences.title')}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {AUDIENCE_ICONS.map((key) => (
              <span key={key} className="rounded-full border border-line px-4 py-2 text-sm font-medium text-navy-950">
                {t(`audiences.items.${key}`)}
              </span>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionHeading align="center" title={t('offerings.title')} description={t('offerings.description')} className="mx-auto" />
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(OFFERING_ICONS) as (keyof typeof OFFERING_ICONS)[]).map((key) => {
              const Icon = OFFERING_ICONS[key]
              return (
                <div key={key} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-data-blue" aria-hidden />
                  <div>
                    <h3 className="text-sm font-bold text-navy-950">{t(`offerings.items.${key}.title`)}</h3>
                    <p className="mt-1 text-xs text-ink-soft">{t(`offerings.items.${key}.description`)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      <section id="quote" className="bg-white py-16">
        <Container className="max-w-3xl">
          <SectionHeading title={t('form.title')} description={t('form.description')} />
          {submitted ? (
            <div className="mt-8 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden />
              <p className="mt-3 font-semibold text-navy-950">{t('forms.successTitle', { ns: 'common' })}</p>
              <p className="mt-1 text-sm text-ink-soft">{t('forms.successBody', { ns: 'common' })}</p>
              <p className="mt-3 text-xs text-ink-soft">{t('forms.referenceLabel', { ns: 'common' })}: <span className="font-mono">{submitted}</span></p>
            </div>
          ) : (
            <form
              className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2"
              noValidate
              onSubmit={handleSubmit(async (values) => {
                setSubmitError(false)
                const result = await submitForm('corporateQuote', values)
                if (result.success) {
                  setSubmitted(result.reference ?? 'OK')
                } else {
                  setSubmitError(true)
                }
              })}
            >
              {submitError && (
                <div className="sm:col-span-2 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <div>
                    <p className="font-semibold">{t('forms.errorTitle', { ns: 'common' })}</p>
                    <p className="text-xs">{t('forms.errorBody', { ns: 'common' })}</p>
                  </div>
                </div>
              )}
              <Input label={t('form.organizationName')} required {...register('organizationName')} error={errors.organizationName && t('forms.required', { ns: 'common' })} />
              <Input label={t('form.sector')} required {...register('sector')} error={errors.sector && t('forms.required', { ns: 'common' })} />
              <Select label={t('forms.country', { ns: 'common' })} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('country')} error={errors.country && t('forms.required', { ns: 'common' })}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{t(`countries.${c.code}`, { ns: 'common' })}</option>
                ))}
              </Select>
              <Input label={t('forms.city', { ns: 'common' })} required {...register('city')} error={errors.city && t('forms.required', { ns: 'common' })} />
              <Input label={t('form.contactName')} required {...register('contactName')} error={errors.contactName && t('forms.required', { ns: 'common' })} />
              <Input label={t('form.position')} required {...register('position')} error={errors.position && t('forms.required', { ns: 'common' })} />
              <Input type="email" label={t('forms.email', { ns: 'common' })} required {...register('email')} error={errors.email && t('forms.invalidEmail', { ns: 'common' })} />
              <Input type="tel" label={t('forms.phone', { ns: 'common' })} required {...register('phone')} error={errors.phone && t('forms.required', { ns: 'common' })} />
              <Input type="number" min={1} label={t('form.participants')} required {...register('participants')} error={errors.participants && t('forms.required', { ns: 'common' })} />
              <Select label={t('form.preferredFormat')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('format')} error={errors.format && t('forms.required', { ns: 'common' })}>
                {['inPerson', 'virtual', 'hybrid', 'corporate', 'coaching'].map((f) => (
                  <option key={f} value={f}>{t(`format.${f}`, { ns: 'common' })}</option>
                ))}
              </Select>
              <Select label={t('form.preferredLanguage')} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('language')} error={errors.language && t('forms.required', { ns: 'common' })}>
                <option value="fr">{t('language.fr', { ns: 'common' })}</option>
                <option value="en">{t('language.en', { ns: 'common' })}</option>
                <option value="bilingual">{t('language.bilingual', { ns: 'common' })}</option>
              </Select>
              <Input label={t('form.timeline')} {...register('timeline')} />
              <Input label={t('form.budget')} {...register('budget')} />
              <div className="sm:col-span-2">
                <Textarea label={t('form.need')} placeholder={t('form.needPlaceholder')} required rows={4} {...register('need')} error={errors.need && t('forms.required', { ns: 'common' })} />
              </div>
              <div className="sm:col-span-2">
                <Textarea label={t('form.comments')} rows={3} {...register('comments')} />
              </div>
              <div className="sm:col-span-2">
                <Checkbox label={t('forms.consent', { ns: 'common' })} {...register('consent')} error={errors.consent && t('forms.required', { ns: 'common' })} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
                  {t('form.submit')}
                </Button>
              </div>
            </form>
          )}
        </Container>
      </section>
    </>
  )
}
