import type { Prisma } from '@prisma/client'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import type { z } from 'zod'
import type { createCourseSchema, updateCourseSchema, listCoursesQuerySchema, moduleSchema } from './schema.js'

const publicOpenStatuses: Prisma.CourseWhereInput['status'] = { not: 'ARCHIVED' }

export async function listCourses(query: z.infer<typeof listCoursesQuerySchema>, isAdmin: boolean) {
  const where: Prisma.CourseWhereInput = {
    ...(isAdmin ? {} : { status: publicOpenStatuses }),
    ...(query.category ? { category: query.category } : {}),
    ...(query.level ? { level: query.level } : {}),
    ...(query.format ? { formats: { has: query.format } } : {}),
    ...(query.language ? { languages: { has: query.language } } : {}),
    ...(query.featured !== undefined ? { featured: query.featured } : {}),
    ...(query.search
      ? {
          OR: [
            { titleFr: { contains: query.search, mode: 'insensitive' } },
            { titleEn: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  return prisma.course.findMany({
    where,
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    include: { modules: { orderBy: { order: 'asc' } }, trainer: true },
  })
}

export async function getCourseBySlug(slug: string) {
  const course = await prisma.course.findUnique({
    where: { slug },
    include: { modules: { orderBy: { order: 'asc' } }, trainer: true },
  })
  if (!course) throw Errors.notFound('Course not found.')
  return course
}

export async function createCourse(input: z.infer<typeof createCourseSchema>) {
  const { modules, ...data } = input
  const existing = await prisma.course.findUnique({ where: { slug: input.slug } })
  if (existing) throw Errors.conflict('A course with this slug already exists.')

  return prisma.course.create({
    data: {
      ...data,
      modules: modules ? { create: modules } : undefined,
    },
    include: { modules: { orderBy: { order: 'asc' } }, trainer: true },
  })
}

export async function updateCourse(slug: string, input: z.infer<typeof updateCourseSchema>) {
  const { modules, ...data } = input
  await getCourseBySlug(slug)
  return prisma.course.update({
    where: { slug },
    data,
    include: { modules: { orderBy: { order: 'asc' } }, trainer: true },
  })
}

export async function deleteCourse(slug: string) {
  await getCourseBySlug(slug)
  await prisma.course.delete({ where: { slug } })
}

export async function addModule(slug: string, input: z.infer<typeof moduleSchema>) {
  const course = await getCourseBySlug(slug)
  return prisma.courseModule.create({ data: { ...input, courseId: course.id } })
}

export async function updateModule(moduleId: string, input: Partial<z.infer<typeof moduleSchema>>) {
  return prisma.courseModule.update({ where: { id: moduleId }, data: input })
}

export async function deleteModule(moduleId: string) {
  await prisma.courseModule.delete({ where: { id: moduleId } })
}
