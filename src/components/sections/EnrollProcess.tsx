import { useTranslation } from 'react-i18next'
import { ClipboardList, CalendarCheck, PenLine, CreditCard, MailCheck } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const STEPS = [
  { key: 'choose', Icon: ClipboardList },
  { key: 'session', Icon: CalendarCheck },
  { key: 'register', Icon: PenLine },
  { key: 'pay', Icon: CreditCard },
  { key: 'confirm', Icon: MailCheck },
] as const

export function EnrollProcess() {
  const { t } = useTranslation('home')

  return (
    <section className="bg-white py-20">
      <Container>
        <SectionHeading align="center" title={t('process.title')} description={t('process.description')} className="mx-auto" />
        <ol className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-5">
          {STEPS.map(({ key, Icon }, i) => (
            <li key={key} className="relative text-center">
              {i < STEPS.length - 1 && (
                <div aria-hidden className="absolute left-1/2 top-6 hidden h-px w-full bg-line sm:block" />
              )}
              <div className="relative mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-white">
                <Icon className="h-5 w-5" aria-hidden />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-navy-950 ring-2 ring-white">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-4 text-sm font-bold text-navy-950">{t(`process.steps.${key}.title`)}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{t(`process.steps.${key}.description`)}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
