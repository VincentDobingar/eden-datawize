import { useTranslation } from 'react-i18next'
import { CalendarDays } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'

export default function EventsPage() {
  const { t } = useTranslation(['resources', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()

  return (
    <>
      <Seo
        title={t('events.meta.title')}
        description={t('events.meta.description')}
        lang={lang}
        path={path('events')}
        alternates={getAlternatePaths('events')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('events.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('events.description')}</p>
        </Container>
      </section>

      <Container className="py-16">
        <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <CalendarDays className="h-8 w-8 text-ink-soft" aria-hidden />
          <p className="mt-4 text-sm text-ink-soft">{t('events.empty')}</p>
        </div>
      </Container>
    </>
  )
}
