import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Button } from '@/components/ui/Button'
import { blogPosts } from '@/data/blogPosts'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { formatDate } from '@/lib/format'

export function ResourcesTeaser() {
  const { t } = useTranslation(['home', 'resources'])
  const lang = useLang()
  const path = useLocalizedPath()
  const latest = blogPosts.slice(0, 3)

  return (
    <section className="bg-white py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading title={t('resourcesTeaser.title')} description={t('resourcesTeaser.description')} />
          <Button to={path('resources')} variant="secondary" icon={<ArrowRight className="h-4 w-4" aria-hidden />} className="shrink-0">
            {t('resourcesTeaser.cta')}
          </Button>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {latest.map((post) => (
            <Link
              key={post.slug}
              to={path('blogDetail', { slug: post.slug })}
              className="group rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-data-blue">
                {formatDate(post.publishedAt, lang)}
              </p>
              <h3 className="mt-2 text-base font-bold text-navy-950 group-hover:text-data-blue">{post.title[lang]}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{post.summary[lang]}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  )
}
