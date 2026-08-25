import type { CurrencyCode } from '@/lib/format'

export type Bilingual = { fr: string; en: string }
export type BilingualList = { fr: string[]; en: string[] }

export type CourseCategory =
  | 'analytics'
  | 'statistics'
  | 'bi'
  | 'programming'
  | 'visualization'
  | 'dataScience'
  | 'ai'
  | 'meal'

export type CourseFormat = 'inPerson' | 'virtual' | 'elearning' | 'hybrid' | 'corporate' | 'coaching'
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced' | 'allLevels'
export type CourseStatus = 'openEnrollment' | 'comingSoon' | 'full' | 'waitlist' | 'onDemand'

export interface CourseModule {
  title: Bilingual
  description: Bilingual
}

export interface Course {
  slug: string
  category: CourseCategory
  level: CourseLevel
  /** Indicative duration set by curriculum design — not a business/commercial fact. */
  duration: Bilingual
  formats: CourseFormat[]
  languages: ('fr' | 'en')[]
  /** Unverified commercial data — kept null until confirmed by Eden Datawize. */
  price: { amount: number; currency: CurrencyCode } | null
  nextSessionDate: string | null
  seatsAvailable: number | null
  trainerSlug: string | null
  status: CourseStatus
  featured: boolean
  certificateIncluded: boolean
  title: Bilingual
  summary: Bilingual
  objectives: BilingualList
  audience: Bilingual
  prerequisites: Bilingual
  skills: BilingualList
  modules: CourseModule[]
  tools: string[]
}

export interface Trainer {
  slug: string
  name: string
  role: Bilingual
  bio: Bilingual
  specialties: string[]
  languages: ('fr' | 'en')[]
  photoUrl: string | null
  linkedin?: string
}

export interface Testimonial {
  id: string
  authorName: string
  authorRole: Bilingual
  quote: Bilingual
  country: string
}

export interface Partner {
  id: string
  name: string
  logoUrl: string
}

export type ResourceCategory = 'article' | 'tutorial' | 'guide' | 'template' | 'study' | 'webinar'

export interface Resource {
  slug: string
  category: ResourceCategory
  title: Bilingual
  summary: Bilingual
  content: Bilingual
  publishedAt: string
  readTimeMinutes: number
  downloadUrl?: string
  tags: string[]
}

export interface BlogPost {
  slug: string
  title: Bilingual
  summary: Bilingual
  content: Bilingual
  publishedAt: string
  readTimeMinutes: number
  author: string
  tags: string[]
}

export interface Session {
  id: string
  courseSlug: string
  startDate: string
  endDate: string
  timezone: string
  countryCode: 'td' | 'rw' | 'online'
  city: string | null
  format: CourseFormat
  language: 'fr' | 'en'
  seatsAvailable: number | null
  status: CourseStatus
  trainerSlug: string | null
}
