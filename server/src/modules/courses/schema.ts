import { z } from 'zod'

const formatEnum = z.enum(['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING'])
const levelEnum = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS'])
const statusEnum = z.enum(['OPEN_ENROLLMENT', 'COMING_SOON', 'FULL', 'WAITLIST', 'ON_DEMAND', 'ARCHIVED'])

export const moduleSchema = z.object({
  order: z.number().int().default(0),
  titleFr: z.string().min(1),
  titleEn: z.string().min(1),
  descriptionFr: z.string().min(1),
  descriptionEn: z.string().min(1),
})

export const createCourseSchema = z.object({
  slug: z.string().min(1),
  category: z.string().min(1),
  level: levelEnum,
  durationFr: z.string().min(1),
  durationEn: z.string().min(1),
  formats: z.array(formatEnum).min(1),
  languages: z.array(z.enum(['fr', 'en'])).min(1),
  priceAmount: z.number().positive().optional(),
  priceCurrency: z.enum(['XAF', 'RWF', 'USD', 'EUR']).optional(),
  status: statusEnum.default('COMING_SOON'),
  featured: z.boolean().default(false),
  certificateIncluded: z.boolean().default(true),
  titleFr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryFr: z.string().min(1),
  summaryEn: z.string().min(1),
  objectivesFr: z.array(z.string()).default([]),
  objectivesEn: z.array(z.string()).default([]),
  audienceFr: z.string().min(1),
  audienceEn: z.string().min(1),
  prerequisitesFr: z.string().min(1),
  prerequisitesEn: z.string().min(1),
  skillsFr: z.array(z.string()).default([]),
  skillsEn: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  trainerId: z.string().uuid().optional(),
  metaTitleFr: z.string().optional(),
  metaTitleEn: z.string().optional(),
  metaDescriptionFr: z.string().optional(),
  metaDescriptionEn: z.string().optional(),
  modules: z.array(moduleSchema).optional(),
})

export const updateCourseSchema = createCourseSchema.partial()

export const listCoursesQuerySchema = z.object({
  category: z.string().optional(),
  level: levelEnum.optional(),
  format: formatEnum.optional(),
  language: z.enum(['fr', 'en']).optional(),
  featured: z.coerce.boolean().optional(),
  search: z.string().optional(),
})
