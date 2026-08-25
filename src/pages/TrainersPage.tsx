import { useTranslation } from 'react-i18next'
import { Users } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { trainers } from '@/data/trainers'

export default function TrainersPage() {
  const { t } = useTranslation(['trainers', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('trainers')}
        alternates={getAlternatePaths('trainers')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="py-16">
        {trainers.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
            <Users className="h-8 w-8 text-ink-soft" aria-hidden />
            <p className="mt-4 text-sm text-ink-soft">{t('empty')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trainers.map((trainer) => (
              <div key={trainer.slug} className="rounded-2xl border border-line bg-white p-6">
                <h3 className="font-bold text-navy-950">{trainer.name}</h3>
                <p className="text-sm text-ink-soft">{trainer.role[lang]}</p>
              </div>
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
