import { useTranslation } from 'react-i18next'
import {
  Target, Users, MapPinned, HeartHandshake, CalendarClock, Languages, BadgeCheck, Laptop,
} from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const ITEMS = [
  { key: 'practical', Icon: Target },
  { key: 'trainers', Icon: Users },
  { key: 'context', Icon: MapPinned },
  { key: 'support', Icon: HeartHandshake },
  { key: 'flexibility', Icon: CalendarClock },
  { key: 'bilingual', Icon: Languages },
  { key: 'certification', Icon: BadgeCheck },
  { key: 'modes', Icon: Laptop },
] as const

export function WhyUs() {
  const { t } = useTranslation('home')

  return (
    <section className="bg-white py-20">
      <Container>
        <SectionHeading align="center" title={t('whyUs.title')} description={t('whyUs.description')} className="mx-auto" />
        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ key, Icon }) => (
            <div key={key} className="text-center">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-navy-950 text-white">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-4 text-sm font-bold text-navy-950">{t(`whyUs.items.${key}.title`)}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{t(`whyUs.items.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
