import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { useLocalizedPath } from '@/hooks/useLang'

export function FinalCta() {
  const { t } = useTranslation('home')
  const path = useLocalizedPath()

  return (
    <section className="bg-brand-gradient py-20">
      <Container className="text-center">
        <h2 className="mx-auto max-w-2xl text-balance text-3xl font-extrabold text-white sm:text-4xl">
          {t('finalCta.title')}
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to={path('courses')} variant="secondary" size="lg">
            {t('finalCta.ctaPrimary')}
          </Button>
          <Button to={path('corporate')} variant="outline" size="lg">
            {t('finalCta.ctaSecondary')}
          </Button>
        </div>
      </Container>
    </section>
  )
}
