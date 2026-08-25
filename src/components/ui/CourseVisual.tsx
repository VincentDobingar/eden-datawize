import { cn } from '@/lib/utils'
import { CATEGORY_PHOTOS } from '@/data/courseCategoryPhotos'

export function CourseVisual({ category, className }: { category: string; className?: string }) {
  const photo = CATEGORY_PHOTOS[category] ?? CATEGORY_PHOTOS.analytics
  return (
    <div className={cn('relative h-full w-full overflow-hidden bg-navy-950', className)}>
      <img src={photo.url} alt="" aria-hidden loading="lazy" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-brand-gradient opacity-30" aria-hidden />
    </div>
  )
}
