import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand'

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-navy-950/5 text-navy-950',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-[#8a5a12]',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-data-blue/10 text-data-blue',
  brand: 'bg-turquoise/10 text-[#0d7d70]',
}

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
