import { useTranslation } from 'react-i18next'
import { Building2, Video, MonitorPlay, Shuffle, Briefcase, UserCheck } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const ITEMS = [
  { key: 'inPerson', Icon: Building2 },
  { key: 'virtual', Icon: Video },
  { key: 'elearning', Icon: MonitorPlay },
  { key: 'hybrid', Icon: Shuffle },
  { key: 'corporate', Icon: Briefcase },
  { key: 'coaching', Icon: UserCheck },
] as const

export function DeliveryModes() {
  const { t } = useTranslation('home')

  return (
    <section className="py-20">
      <Container>
        <SectionHeading align="center" title={t('deliveryModes.title')} description={t('deliveryModes.description')} className="mx-auto" />
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
          {ITEMS.map(({ key, Icon }) => (
            <div key={key} className="rounded-2xl border border-line bg-white p-5">
              <Icon className="h-5 w-5 text-turquoise" aria-hidden />
              <h3 className="mt-3 text-sm font-bold text-navy-950">{t(`deliveryModes.items.${key}.title`)}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{t(`deliveryModes.items.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
