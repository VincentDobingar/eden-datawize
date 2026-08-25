import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Clock, MapPin } from 'lucide-react'
import { Card } from './Card'
import { Badge } from './Badge'
import { StatusBadge } from './StatusBadge'
import { CourseVisual } from './CourseVisual'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { formatPrice } from '@/lib/format'
import type { Course } from '@/data/types'

export function CourseCard({ course }: { course: Course }) {
  const lang = useLang()
  const { t } = useTranslation(['courses', 'common'])
  const path = useLocalizedPath()

  return (
    <Card className="flex flex-col overflow-hidden">
      <Link to={path('courseDetail', { slug: course.slug })} className="block h-36" tabIndex={-1} aria-hidden>
        <CourseVisual category={course.category} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={course.status} />
          <Badge tone="info">{t(`level.${course.level}`, { ns: 'common' })}</Badge>
        </div>
        <h3 className="text-lg font-bold text-navy-950">
          <Link to={path('courseDetail', { slug: course.slug })} className="hover:text-data-blue">
            {course.title[lang]}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-ink-soft">{course.summary[lang]}</p>

        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {course.duration[lang]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {course.formats.map((f) => t(`format.${f}`, { ns: 'common' })).join(' · ')}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm font-semibold text-navy-950">
            {course.price
              ? `${t('card.from', { ns: 'courses' })} ${formatPrice(course.price.amount, course.price.currency, lang)}`
              : t('card.priceOnRequest', { ns: 'courses' })}
          </span>
          <Link
            to={path('courseDetail', { slug: course.slug })}
            className="text-sm font-semibold text-data-blue hover:text-turquoise"
          >
            {t('card.viewProgram', { ns: 'courses' })} →
          </Link>
        </div>
      </div>
    </Card>
  )
}
