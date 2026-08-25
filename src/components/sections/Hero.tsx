import { useTranslation } from 'react-i18next'
import { ArrowRight, BarChart3, TrendingUp } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { useLocalizedPath } from '@/hooks/useLang'
import { getStockPhoto } from '@/data/stockPhotos'

export function Hero() {
  const { t } = useTranslation('home')
  const path = useLocalizedPath()
  const photo = getStockPhoto(30688596)

  return (
    <section className="relative overflow-hidden bg-navy-950">
      <img
        src={photo.url}
        alt=""
        aria-hidden
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-brand-gradient opacity-90"
      />
      <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{
        backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }} />

      <Container className="relative grid grid-cols-1 items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div className="max-w-xl animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white">
            {t('hero.badge')}
          </span>
          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            {t('hero.title')}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
            {t('hero.description')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={path('courses')} size="lg" icon={<ArrowRight className="h-4 w-4" aria-hidden />}>
              {t('hero.ctaPrimary')}
            </Button>
            <Button to={path('corporate')} variant="outline" size="lg">
              {t('hero.ctaSecondary')}
            </Button>
          </div>
        </div>

        <div className="relative hidden lg:block" aria-hidden>
          <div className="ml-auto flex max-w-md flex-col gap-4 rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-6 w-6 text-turquoise-light" />
              <span className="text-xs font-semibold text-white/60">Power BI · Python · SQL</span>
            </div>
            <div className="flex h-40 items-end gap-3">
              {[35, 55, 40, 70, 60, 85, 95].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-data-blue to-turquoise-light"
                  style={{ height: `${h}%`, opacity: 0.6 + i * 0.05 }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-white/15 pt-4">
              <BarChart3 className="h-4 w-4 text-white/60" />
              <span className="text-xs text-white/60">Chad · Rwanda · Africa</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
