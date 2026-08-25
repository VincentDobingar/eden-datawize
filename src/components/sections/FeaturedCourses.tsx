import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Button } from '@/components/ui/Button'
import { CourseCard } from '@/components/ui/CourseCard'
import { getFeaturedCourses } from '@/data/courses'
import { useLocalizedPath } from '@/hooks/useLang'

export function FeaturedCourses() {
  const { t } = useTranslation('home')
  const path = useLocalizedPath()
  const featured = getFeaturedCourses().slice(0, 6)

  return (
    <section className="py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading title={t('featuredCourses.title')} description={t('featuredCourses.description')} />
          <Button to={path('courses')} variant="secondary" icon={<ArrowRight className="h-4 w-4" aria-hidden />} className="shrink-0">
            {t('featuredCourses.cta')}
          </Button>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </Container>
    </section>
  )
}
