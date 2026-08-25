import { useTranslation } from 'react-i18next'
import { Badge } from './Badge'
import type { CourseStatus } from '@/data/types'

const toneByStatus: Record<CourseStatus, 'success' | 'info' | 'danger' | 'warning' | 'neutral'> = {
  openEnrollment: 'success',
  comingSoon: 'info',
  full: 'danger',
  waitlist: 'warning',
  onDemand: 'neutral',
}

export function StatusBadge({ status }: { status: CourseStatus }) {
  const { t } = useTranslation('common')
  return <Badge tone={toneByStatus[status]}>{t(`status.${status}`)}</Badge>
}
