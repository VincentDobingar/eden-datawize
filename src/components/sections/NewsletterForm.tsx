import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Check, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { submitForm } from '@/lib/api'
import { cn } from '@/lib/utils'

const schema = z.object({
  firstName: z.string().optional(),
  email: z.string().email(),
  consent: z.literal(true),
})
type FormValues = z.infer<typeof schema>

export function NewsletterForm({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const { t } = useTranslation('common')
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  if (status === 'success') {
    return (
      <p className={cn('inline-flex items-center gap-2 text-sm font-medium', variant === 'dark' ? 'text-white' : 'text-success')}>
        <Check className="h-4 w-4" aria-hidden />
        {t('forms.successTitle')}
      </p>
    )
  }

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
      onSubmit={handleSubmit(async (values) => {
        const result = await submitForm('newsletter', values)
        if (result.success) {
          setStatus('success')
          reset()
        } else {
          setStatus('error')
        }
      })}
      noValidate
    >
      <div className="flex-1">
        <label htmlFor="newsletter-email" className="sr-only">
          {t('forms.email')}
        </label>
        <input
          id="newsletter-email"
          type="email"
          placeholder={t('newsletter.placeholder')}
          aria-invalid={!!errors.email}
          className={cn(
            'w-full rounded-full border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-data-blue/30',
            variant === 'dark'
              ? 'border-white/30 bg-white/10 text-white placeholder:text-white/60'
              : 'border-line bg-white text-navy-950',
          )}
          {...register('email')}
        />
        {errors.email && <p className="mt-1 text-xs font-medium text-danger">{t('forms.invalidEmail')}</p>}
      </div>
      <Button type="submit" size="md" disabled={isSubmitting} variant={variant === 'dark' ? 'outline' : 'primary'}>
        {t('newsletter.cta')}
      </Button>
      <label className={cn('flex basis-full items-start gap-2 text-xs', variant === 'dark' ? 'text-white/70' : 'text-ink-soft')}>
        <input type="checkbox" className="mt-0.5" {...register('consent')} />
        {t('forms.newsletterConsent')}
      </label>
      {status === 'error' && (
        <p className={cn('flex basis-full items-center gap-2 text-xs font-medium', variant === 'dark' ? 'text-white' : 'text-danger')}>
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          {t('forms.errorBody')}
        </p>
      )}
    </form>
  )
}
