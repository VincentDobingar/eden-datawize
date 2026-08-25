import { courses } from './courses'

export interface Stat {
  key: 'learners' | 'courses' | 'organizations' | 'countries' | 'satisfaction' | 'certifications'
  value: number | null
  suffix?: string
  /** true while this value is a placeholder standing in for a real figure. */
  placeholder?: boolean
}

/**
 * Homepage key indicators.
 *
 * "courses" is derived from the real catalogue below — never a placeholder.
 * The rest were explicitly requested by Eden Datawize as *illustrative* placeholder
 * figures (client decision, 2026-08-14) so the homepage reads as premium/complete
 * while real numbers are being gathered. Each is flagged `placeholder: true` so
 * they're easy to find and swap for verified figures before public launch.
 */
export const stats: Stat[] = [
  { key: 'learners', value: 850, placeholder: true },
  { key: 'courses', value: courses.length, suffix: '' },
  { key: 'organizations', value: 45, placeholder: true },
  { key: 'countries', value: 9, placeholder: true },
  { key: 'satisfaction', value: 96, suffix: '%', placeholder: true },
  { key: 'certifications', value: 620, placeholder: true },
]
