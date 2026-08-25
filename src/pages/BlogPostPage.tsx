import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import { Seo, breadcrumbJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Badge } from '@/components/ui/Badge'
import { getBlogPostBySlug, blogPosts } from '@/data/blogPosts'
import { formatDate } from '@/lib/format'
import NotFoundPage from './NotFoundPage'

export function getBlogStaticPaths(): string[] {
  return blogPosts.map((p) => p.slug)
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation(['resources', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const post = slug ? getBlogPostBySlug(slug) : undefined

  if (!post) return <NotFoundPage />

  const detailPath = path('blogDetail', { slug: post.slug })

  return (
    <>
      <Seo
        title={`${post.title[lang]} | Eden Datawize Blog`}
        description={post.summary[lang]}
        lang={lang}
        path={detailPath}
        alternates={getAlternatePaths('blogDetail', { slug: post.slug })}
        type="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title[lang],
            description: post.summary[lang],
            datePublished: post.publishedAt,
            author: { '@type': 'Organization', name: post.author },
          },
          breadcrumbJsonLd([
            { name: t('nav.home', { ns: 'common' }), url: path('home') },
            { name: t('nav.blog', { ns: 'common' }), url: path('blog') },
            { name: post.title[lang], url: detailPath },
          ]),
        ]}
      />

      <Container className="max-w-2xl py-16">
        <Link to={path('blog')} className="text-sm font-medium text-ink-soft hover:text-navy-950">
          ← {t('blog.backToBlog')}
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-950">{post.title[lang]}</h1>
        <p className="mt-3 text-sm text-ink-soft">
          {t('blog.publishedOn')} {formatDate(post.publishedAt, lang)} · {t('blog.by')} {post.author} · {post.readTimeMinutes} min
        </p>
        <div className="prose prose-sm mt-8 max-w-none text-ink">
          <p className="whitespace-pre-line leading-relaxed">{post.content[lang]}</p>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <Share2 className="h-3.5 w-3.5" aria-hidden />
            {t('blog.share')}
          </span>
        </div>
      </Container>
    </>
  )
}
