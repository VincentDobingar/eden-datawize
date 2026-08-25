import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Accordion } from '@/components/ui/Accordion'

interface FaqItem { category: string; question: string; answer: string }

export default function FaqPage() {
  const { t } = useTranslation(['faq', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const items = t('items', { returnObjects: true }) as FaqItem[]
  const categories = Array.from(new Set(items.map((i) => i.category)))
  const [active, setActive] = useState<string>('')

  const filtered = active ? items.filter((i) => i.category === active) : items

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  }

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('faq')}
        alternates={getAlternatePaths('faq')}
        jsonLd={[organizationJsonLd(lang), faqJsonLd]}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="max-w-3xl py-16">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActive('')}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${active === '' ? 'border-navy-950 bg-navy-950 text-white' : 'border-line text-ink-soft'}`}
          >
            {t('buttons.seeAll', { ns: 'common' })}
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${active === c ? 'border-navy-950 bg-navy-950 text-white' : 'border-line text-ink-soft'}`}
            >
              {t(`categories.${c}`)}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <Accordion items={filtered} />
        </div>
      </Container>
    </>
  )
}
