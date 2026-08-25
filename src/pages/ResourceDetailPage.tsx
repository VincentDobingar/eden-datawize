import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { Seo, breadcrumbJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Badge } from '@/components/ui/Badge'
import { getResourceBySlug, resources } from '@/data/resources'
import { formatDate } from '@/lib/format'
import NotFoundPage from './NotFoundPage'

export function getResourceStaticPaths(): string[] {
  return resources.map((r) => r.slug)
}

export default function ResourceDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation(['resources', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const resource = slug ? getResourceBySlug(slug) : undefined

  if (!resource) return <NotFoundPage />

  const detailPath = path('resourceDetail', { slug: resource.slug })

  return (
    <>
      <Seo
        title={`${resource.title[lang]} | Eden Datawize`}
        description={resource.summary[lang]}
        lang={lang}
        path={detailPath}
        alternates={getAlternatePaths('resourceDetail', { slug: resource.slug })}
        type="article"
        jsonLd={breadcrumbJsonLd([
          { name: t('nav.home', { ns: 'common' }), url: path('home') },
          { name: t('nav.resources', { ns: 'common' }), url: path('resources') },
          { name: resource.title[lang], url: detailPath },
        ])}
      />

      <Container className="max-w-2xl py-16">
        <Link to={path('resources')} className="text-sm font-medium text-ink-soft hover:text-navy-950">
          ← {t('nav.resources', { ns: 'common' })}
        </Link>
        <Badge tone="info" className="mt-4">{t(`categories.${resource.category}`)}</Badge>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-950">{resource.title[lang]}</h1>
        <p className="mt-3 text-sm text-ink-soft">
          {formatDate(resource.publishedAt, lang)} · {resource.readTimeMinutes} {t('card.readTime')}
        </p>
        <div className="prose prose-sm mt-8 max-w-none text-ink">
          <p className="whitespace-pre-line leading-relaxed">{resource.content[lang]}</p>
        </div>
        {resource.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-6">
            {resource.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
