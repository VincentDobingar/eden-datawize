import { useTranslation } from 'react-i18next'
import { ArrowRight, Building2 } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { useLocalizedPath } from '@/hooks/useLang'

export function CorporateTeaser() {
  const { t } = useTranslation('home')
  const path = useLocalizedPath()

  return (
    <section className="py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-navy-950 px-8 py-14 sm:px-14">
          <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-turquoise/20 blur-3xl" />
          <div aria-hidden className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-data-blue/20 blur-3xl" />
          <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <Building2 className="h-8 w-8 text-turquoise-light" aria-hidden />
              <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{t('corporateTeaser.title')}</h2>
              <p className="mt-3 text-white/75">{t('corporateTeaser.description')}</p>
            </div>
            <Button to={path('corporate')} variant="outline" size="lg" icon={<ArrowRight className="h-4 w-4" aria-hidden />} className="shrink-0">
              {t('corporateTeaser.cta')}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  )
}
