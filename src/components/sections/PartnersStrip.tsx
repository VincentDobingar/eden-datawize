import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui/Container'
import { partners } from '@/data/testimonials'

export function PartnersStrip() {
  const { t } = useTranslation('home')

  if (partners.length === 0) {
    return (
      <section className="py-10">
        <Container>
          <p className="text-center text-xs font-semibold uppercase tracking-wide text-ink-soft/70">
            {t('partners.title')} — {t('partners.empty')}
          </p>
        </Container>
      </section>
    )
  }

  return (
    <section className="border-y border-line bg-surface py-10">
      <Container>
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-wide text-ink-soft">{t('partners.title')}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 opacity-80 grayscale">
          {partners.map((p) => (
            <img key={p.id} src={p.logoUrl} alt={p.name} className="h-8 w-auto" />
          ))}
        </div>
      </Container>
    </section>
  )
}
