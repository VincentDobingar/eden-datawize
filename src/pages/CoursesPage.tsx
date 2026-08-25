import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { Select } from '@/components/ui/Field'
import { CourseCard } from '@/components/ui/CourseCard'
import { courses } from '@/data/courses'
import type { CourseCategory, CourseFormat, CourseLevel } from '@/data/types'

const CATEGORIES: CourseCategory[] = ['analytics', 'statistics', 'bi', 'programming', 'visualization', 'dataScience', 'ai', 'meal']
const LEVELS: CourseLevel[] = ['beginner', 'intermediate', 'advanced', 'allLevels']
const FORMATS: CourseFormat[] = ['inPerson', 'virtual', 'elearning', 'hybrid', 'corporate', 'coaching']

export default function CoursesPage() {
  const { t } = useTranslation(['courses', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [format, setFormat] = useState('')
  const [onlineOnly, setOnlineOnly] = useState(false)

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (search && !c.title[lang].toLowerCase().includes(search.toLowerCase())) return false
      if (category && c.category !== category) return false
      if (level && c.level !== level) return false
      if (format && !c.formats.includes(format as CourseFormat)) return false
      if (onlineOnly && !c.formats.some((f) => f === 'virtual' || f === 'elearning')) return false
      return true
    })
  }, [search, category, level, format, onlineOnly, lang])

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('courses')}
        alternates={getAlternatePaths('courses')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="bg-navy-950 py-16">
        <Container>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <section className="border-b border-line bg-white py-6">
        <Container>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('filters.searchPlaceholder')}
                aria-label={t('filters.search')}
                className="w-full rounded-lg border border-line py-2.5 pl-10 pr-3 text-sm focus:border-data-blue focus:outline-none focus:ring-2 focus:ring-data-blue/20"
              />
            </div>
            <Select aria-label={t('filters.domain')} value={category} onChange={(e) => setCategory(e.target.value)} placeholder={t('filters.domain')}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`categories.${c}`, { ns: 'courses' })}
                </option>
              ))}
            </Select>
            <Select aria-label={t('filters.level')} value={level} onChange={(e) => setLevel(e.target.value)} placeholder={t('filters.level')}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{t(`level.${l}`, { ns: 'common' })}</option>
              ))}
            </Select>
            <Select aria-label={t('filters.format')} value={format} onChange={(e) => setFormat(e.target.value)} placeholder={t('filters.format')}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>{t(`format.${f}`, { ns: 'common' })}</option>
              ))}
            </Select>
          </div>
          <label className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={onlineOnly} onChange={(e) => setOnlineOnly(e.target.checked)} className="rounded border-line text-data-blue" />
            {t('filters.onlineOnly')}
          </label>
        </Container>
      </section>

      <section className="py-10">
        <Container>
          <p className="mb-6 text-sm text-ink-soft">
            {t('filters.resultsCount', { count: filtered.length })}
          </p>
          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white py-16 text-center text-sm text-ink-soft">
              {t('filters.noResults')}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  )
}
