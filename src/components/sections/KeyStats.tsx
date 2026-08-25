import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui/Container'
import { stats } from '@/data/stats'
import { useLang } from '@/hooks/useLang'
import { formatNumber } from '@/lib/format'

export function KeyStats() {
  const { t } = useTranslation('home')
  const lang = useLang()

  return (
    <section className="border-y border-line bg-white py-12">
      <Container>
        <h2 className="sr-only">{t('stats.title')}</h2>
        <dl className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.key} className="text-center">
              <dt className="order-2 mt-1 text-xs font-medium uppercase tracking-wide text-ink-soft">
                {t(`stats.${stat.key}`)}
              </dt>
              <dd className="order-1 font-mono text-3xl font-bold text-navy-950">
                {stat.value === null ? '—' : `${formatNumber(stat.value, lang)}${stat.suffix ?? '+'}`}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
