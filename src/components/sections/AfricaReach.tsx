import { useTranslation } from 'react-i18next'
import { Globe2, MapPin, Wifi } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { priorityCountries } from '@/data/countries'

export function AfricaReach() {
  const { t } = useTranslation(['home', 'common'])

  return (
    <section className="py-20">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow={t('africaReach.priorityLabel')} title={t('africaReach.title')} description={t('africaReach.description')} />

            <div className="mt-6 flex flex-wrap gap-3">
              {priorityCountries.map((c) => (
                <span
                  key={c.code}
                  className="inline-flex items-center gap-2 rounded-full bg-navy-950 px-4 py-2 text-sm font-semibold text-white"
                >
                  <MapPin className="h-4 w-4 text-turquoise-light" aria-hidden />
                  {t(`priorityCountries.${c.code}`, { ns: 'common' })}
                </span>
              ))}
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-navy-950">
                <Globe2 className="h-4 w-4 text-data-blue" aria-hidden />
                Afrique
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-brand-gradient-soft p-8">
            <Wifi className="h-8 w-8 text-data-blue" aria-hidden />
            <h3 className="mt-4 text-lg font-bold text-navy-950">{t('africaReach.onlineTitle')}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t('africaReach.onlineDescription')}</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
