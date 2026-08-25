import { useTranslation } from 'react-i18next'
import {
  GraduationCap, Sigma, LineChart, PieChart, LayoutDashboard, Brain, Sparkles, ClipboardCheck,
} from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

const ITEMS = [
  { key: 'training', Icon: GraduationCap },
  { key: 'statistics', Icon: Sigma },
  { key: 'analytics', Icon: LineChart },
  { key: 'visualization', Icon: PieChart },
  { key: 'bi', Icon: LayoutDashboard },
  { key: 'dataScience', Icon: Brain },
  { key: 'ai', Icon: Sparkles },
  { key: 'meal', Icon: ClipboardCheck },
] as const

export function ExpertiseAreas() {
  const { t } = useTranslation('home')

  return (
    <section className="py-20">
      <Container>
        <SectionHeading align="center" eyebrow="Eden Datawize" title={t('expertise.title')} description={t('expertise.description')} className="mx-auto" />
        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {ITEMS.map(({ key, Icon }) => (
            <div
              key={key}
              className="group rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-data-blue/40 hover:shadow-card"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-data-blue">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-4 text-sm font-bold text-navy-950">{t(`expertise.items.${key}.title`)}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{t(`expertise.items.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
