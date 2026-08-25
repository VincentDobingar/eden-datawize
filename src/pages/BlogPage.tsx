import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { blogPosts } from '@/data/blogPosts'
import { formatDate } from '@/lib/format'

export default function BlogPage() {
  const { t } = useTranslation(['resources', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()

  return (
    <>
      <Seo
        title={t('blog.meta.title')}
        description={t('blog.meta.description')}
        lang={lang}
        path={path('blog')}
        alternates={getAlternatePaths('blog')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('blog.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('blog.description')}</p>
        </Container>
      </section>

      <Container className="py-16">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <Link
              key={post.slug}
              to={path('blogDetail', { slug: post.slug })}
              className="flex flex-col rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-data-blue">
                {formatDate(post.publishedAt, lang)} · {post.readTimeMinutes} min
              </p>
              <h2 className="mt-2 text-base font-bold text-navy-950">{post.title[lang]}</h2>
              <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-soft">{post.summary[lang]}</p>
              <p className="mt-4 border-t border-line pt-3 text-xs font-medium text-ink-soft">{post.author}</p>
            </Link>
          ))}
        </div>
      </Container>
    </>
  )
}
