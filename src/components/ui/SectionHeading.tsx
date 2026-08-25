import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-data-blue">{eyebrow}</p>
      )}
      <h2 className="text-balance text-2xl font-bold text-navy-950 sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-base text-ink-soft">{description}</p>}
    </div>
  )
}
