import { useTranslation } from 'react-i18next'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Download, Mail, Share2, Users } from 'lucide-react'
import { Seo, breadcrumbJsonLd, SITE_URL } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Badge } from '@/components/ui/Badge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'
import { CourseVisual } from '@/components/ui/CourseVisual'
import { CourseCard } from '@/components/ui/CourseCard'
import { getCourseBySlug, getSimilarCourses, courses } from '@/data/courses'
import { formatPrice } from '@/lib/format'
import NotFoundPage from './NotFoundPage'

export function getCourseStaticPaths(): string[] {
  return courses.map((c) => c.slug)
}

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation(['courses', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const course = slug ? getCourseBySlug(slug) : undefined

  if (!course) return <NotFoundPage />

  const similar = getSimilarCourses(course)
  const detailPath = path('courseDetail', { slug: course.slug })

  return (
    <>
      <Seo
        title={`${course.title[lang]} | Eden Datawize`}
        description={course.summary[lang]}
        lang={lang}
        path={detailPath}
        alternates={getAlternatePaths('courseDetail', { slug: course.slug })}
        type="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: course.title[lang],
            description: course.summary[lang],
            provider: { '@type': 'EducationalOrganization', name: 'Eden Datawize', sameAs: SITE_URL },
            inLanguage: course.languages,
          },
          breadcrumbJsonLd([
            { name: t('nav.home', { ns: 'common' }), url: path('home') },
            { name: t('nav.courses', { ns: 'common' }), url: path('courses') },
            { name: course.title[lang], url: detailPath },
          ]),
        ]}
      />

      <section className="bg-navy-950 py-12">
        <Container>
          <Link to={path('courses')} className="text-sm font-medium text-white/60 hover:text-white">
            ← {t('detail.backToCourses')}
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={course.status} />
            <Badge tone="info">{t(`categories.${course.category}`)}</Badge>
            <Badge tone="neutral" className="!bg-white/10 !text-white">{t(`level.${course.level}`, { ns: 'common' })}</Badge>
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold text-white sm:text-4xl">{course.title[lang]}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{course.summary[lang]}</p>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div className="h-48 overflow-hidden rounded-2xl">
            <CourseVisual category={course.category} />
          </div>

          <section>
            <h2 className="text-xl font-bold text-navy-950">{t('detail.objectives')}</h2>
            <ul className="mt-4 space-y-2.5">
              {course.objectives[lang].map((o, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-turquoise" aria-hidden />
                  {o}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-soft">{t('detail.audience')}</h2>
              <p className="mt-2 text-sm text-ink">{course.audience[lang]}</p>
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-soft">{t('detail.prerequisites')}</h2>
              <p className="mt-2 text-sm text-ink">{course.prerequisites[lang]}</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy-950">{t('detail.skills')}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {course.skills[lang].map((s) => (
                <Badge key={s} tone="brand">{s}</Badge>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy-950">{t('detail.program')}</h2>
            <ol className="mt-4 space-y-4">
              {course.modules.map((m, i) => (
                <li key={i} className="rounded-xl border border-line bg-white p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-data-blue">{t('detail.modules')} {i + 1}</p>
                  <h3 className="mt-1 font-bold text-navy-950">{m.title[lang]}</h3>
                  <p className="mt-1.5 text-sm text-ink-soft">{m.description[lang]}</p>
                </li>
              ))}
            </ol>
          </section>

          {course.tools.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-navy-950">{t('detail.tools')}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.tools.map((tool) => (
                  <Badge key={tool}>{tool}</Badge>
                ))}
              </div>
            </section>
          )}

          {similar.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-navy-950">{t('detail.similarCourses')}</h2>
              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {similar.map((c) => (
                  <CourseCard key={c.slug} course={c} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <p className="text-2xl font-bold text-navy-950">
              {course.price
                ? formatPrice(course.price.amount, course.price.currency, lang)
                : `[${t('placeholder.toComplete', { ns: 'common' })}]`}
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-line pb-3">
                <dt className="text-ink-soft">{t('misc.duration', { ns: 'common' })}</dt>
                <dd className="font-medium text-navy-950">{course.duration[lang]}</dd>
              </div>
              <div className="flex justify-between border-b border-line pb-3">
                <dt className="text-ink-soft">{t('misc.nextSession', { ns: 'common' })}</dt>
                <dd className="font-medium text-navy-950">
                  {course.nextSessionDate ?? `[${t('placeholder.toComplete', { ns: 'common' })}]`}
                </dd>
              </div>
              <div className="flex justify-between border-b border-line pb-3">
                <dt className="text-ink-soft">{t('detail.seatsAvailable')}</dt>
                <dd className="inline-flex items-center gap-1 font-medium text-navy-950">
                  <Users className="h-3.5 w-3.5" aria-hidden />
                  {course.seatsAvailable ?? `[${t('placeholder.toComplete', { ns: 'common' })}]`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">{t('misc.certificate', { ns: 'common' })}</dt>
                <dd className="font-medium text-navy-950">{course.certificateIncluded ? '✓' : '—'}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-2.5">
              <Button to={`${path('enroll')}?course=${course.slug}`} size="lg" className="w-full">
                {course.status === 'full' ? t('buttons.joinWaitlist', { ns: 'common' }) : t('buttons.enroll', { ns: 'common' })}
              </Button>
              <Button href="#" variant="secondary" size="md" className="w-full" icon={<Download className="h-4 w-4" aria-hidden />} iconPosition="left">
                {t('detail.downloadBrochure')}
              </Button>
              <Button to={path('contact')} variant="ghost" size="md" className="w-full" icon={<Mail className="h-4 w-4" aria-hidden />} iconPosition="left">
                {t('detail.requestInfo')}
              </Button>
              <Button to={path('corporate')} variant="ghost" size="md" className="w-full">
                {t('detail.requestCorporate')}
              </Button>
            </div>

            <button
              type="button"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-navy-950"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden />
              {t('detail.shareTitle')}
            </button>
          </div>
        </aside>
      </Container>
    </>
  )
}
