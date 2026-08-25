import { useTranslation } from 'react-i18next'
import { CalendarClock } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { sessions } from '@/data/sessions'

export default function SessionsPage() {
  const { t } = useTranslation(['sessions', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('sessions')}
        alternates={getAlternatePaths('sessions')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="py-16">
        <p className="mb-8 rounded-xl border border-line bg-surface px-5 py-3 text-sm text-ink-soft">{t('onlineNote')}</p>

        {sessions.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
            <CalendarClock className="h-8 w-8 text-ink-soft" aria-hidden />
            <p className="mt-4 text-sm text-ink-soft">{t('empty')}</p>
            <Button to={path('contact')} variant="secondary" className="mt-6">
              {t('buttons.requestInfo', { ns: 'common' })}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface text-xs font-bold uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3">{t('table.course')}</th>
                  <th className="px-4 py-3">{t('table.date')}</th>
                  <th className="px-4 py-3">{t('table.location')}</th>
                  <th className="px-4 py-3">{t('table.format')}</th>
                  <th className="px-4 py-3">{t('table.status')}</th>
                </tr>
              </thead>
              <tbody />
            </table>
          </div>
        )}
      </Container>
    </>
  )
}
