import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, AlertCircle, Mail, MapPin, Phone, MessageCircle, Clock } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Input, Select, Textarea, Checkbox } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { Accordion } from '@/components/ui/Accordion'
import { countries } from '@/data/countries'
import { submitForm } from '@/lib/api'

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  country: z.string().min(1),
  phone: z.string().optional(),
  requestType: z.string().min(1),
  subject: z.string().min(1),
  message: z.string().min(10),
  consent: z.literal(true),
})
type FormValues = z.infer<typeof schema>

export default function ContactPage() {
  const { t } = useTranslation(['contact', 'common', 'faq'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState(false)
  const faqItems = t('items', { ns: 'faq', returnObjects: true }) as { question: string; answer: string }[]

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) })

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('contact')}
        alternates={getAlternatePaths('contact')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-navy-950">{t('info.title')}</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-data-blue" aria-hidden />
              <div>
                <p className="font-medium text-navy-950">{t('info.phone')}</p>
                {(t('info.phoneValues', { returnObjects: true }) as string[]).map((value) => (
                  <p key={value} className="text-ink-soft">{value}</p>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-turquoise" aria-hidden />
              <div>
                <p className="font-medium text-navy-950">{t('info.whatsapp')}</p>
                {(t('info.whatsappValues', { returnObjects: true }) as string[]).map((value) => (
                  <p key={value} className="text-ink-soft">{value}</p>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-data-blue" aria-hidden />
              <div>
                <p className="font-medium text-navy-950">{t('info.email')}</p>
                <p className="text-ink-soft">{t('info.emailValue')}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turquoise" aria-hidden />
              <div>
                <p className="font-medium text-navy-950">{t('info.address')}</p>
                <p className="text-ink-soft">{t('info.addressValue')}</p>
                <p className="mt-1 text-xs text-ink-soft">{t('info.remote')}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-data-blue" aria-hidden />
              <div>
                <p className="font-medium text-navy-950">{t('info.hours')}</p>
                <p className="text-ink-soft">{t('info.hoursValue')}</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-lg font-bold text-navy-950">{t('form.title')}</h2>
          {submitted ? (
            <div className="mt-6 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden />
              <p className="mt-3 font-semibold text-navy-950">{t('forms.successTitle', { ns: 'common' })}</p>
              <p className="mt-1 text-sm text-ink-soft">{t('forms.successBody', { ns: 'common' })}</p>
            </div>
          ) : (
            <form
              className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2"
              noValidate
              onSubmit={handleSubmit(async (values) => {
                setSubmitError(false)
                const result = await submitForm('contact', values)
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
              <Input label={t('forms.firstName', { ns: 'common' })} required {...register('name')} error={errors.name && t('forms.required', { ns: 'common' })} />
              <Input type="email" label={t('forms.email', { ns: 'common' })} required {...register('email')} error={errors.email && t('forms.invalidEmail', { ns: 'common' })} />
              <Select label={t('forms.country', { ns: 'common' })} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('country')} error={errors.country && t('forms.required', { ns: 'common' })}>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{t(`countries.${c.code}`, { ns: 'common' })}</option>
                ))}
              </Select>
              <Input type="tel" label={t('forms.phone', { ns: 'common' })} {...register('phone')} />
              <Select label={t('forms.requestType', { ns: 'common' })} required placeholder={t('forms.selectPlaceholder', { ns: 'common' })} {...register('requestType')} error={errors.requestType && t('forms.required', { ns: 'common' })}>
                {Object.entries(t('form.requestTypeOptions', { ns: 'contact', returnObjects: true }) as Record<string, string>).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Select>
              <Input label={t('forms.subject', { ns: 'common' })} required {...register('subject')} error={errors.subject && t('forms.required', { ns: 'common' })} />
              <div className="sm:col-span-2">
                <Textarea label={t('forms.message', { ns: 'common' })} required rows={5} {...register('message')} error={errors.message && t('forms.required', { ns: 'common' })} />
              </div>
              <div className="sm:col-span-2">
                <Checkbox label={t('forms.consent', { ns: 'common' })} {...register('consent')} error={errors.consent && t('forms.required', { ns: 'common' })} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {t('buttons.send', { ns: 'common' })}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Container>

      <section className="border-t border-line bg-white py-16">
        <Container className="max-w-3xl">
          <h2 className="text-lg font-bold text-navy-950">{t('quickFaq.title')}</h2>
          <div className="mt-6">
            <Accordion items={faqItems.slice(0, 4)} />
          </div>
        </Container>
      </section>
    </>
  )
}
