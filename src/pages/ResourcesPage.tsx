import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Download, FileText } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Badge } from '@/components/ui/Badge'
import { resources } from '@/data/resources'
import { formatDate } from '@/lib/format'
import type { ResourceCategory } from '@/data/types'

const CATEGORIES: ResourceCategory[] = ['article', 'tutorial', 'guide', 'template', 'study', 'webinar']

export default function ResourcesPage() {
  const { t } = useTranslation(['resources', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const [category, setCategory] = useState<ResourceCategory | ''>('')

  const filtered = category ? resources.filter((r) => r.category === category) : resources

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('resources')}
        alternates={getAlternatePaths('resources')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <section className="border-b border-line bg-white py-6">
        <Container className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${category === '' ? 'border-navy-950 bg-navy-950 text-white' : 'border-line text-ink-soft'}`}
          >
            {t('filters.all')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${category === c ? 'border-navy-950 bg-navy-950 text-white' : 'border-line text-ink-soft'}`}
            >
              {t(`categories.${c}`)}
            </button>
          ))}
        </Container>
      </section>

      <Container className="py-16">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((resource) => (
            <Link
              key={resource.slug}
              to={path('resourceDetail', { slug: resource.slug })}
              className="flex flex-col rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <Badge tone="info">{t(`categories.${resource.category}`)}</Badge>
                {resource.downloadUrl && <Download className="h-4 w-4 text-ink-soft" aria-hidden />}
              </div>
              <h2 className="mt-3 text-base font-bold text-navy-950">{resource.title[lang]}</h2>
              <p className="mt-2 line-clamp-2 flex-1 text-sm text-ink-soft">{resource.summary[lang]}</p>
              <div className="mt-4 flex items-center gap-3 border-t border-line pt-3 text-xs text-ink-soft">
                <FileText className="h-3.5 w-3.5" aria-hidden />
                {formatDate(resource.publishedAt, lang)} · {resource.readTimeMinutes} {t('card.readTime')}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </>
  )
}
