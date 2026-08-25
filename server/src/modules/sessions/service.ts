import type { Prisma } from '@prisma/client'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import type { z } from 'zod'
import type { createSessionSchema, updateSessionSchema, listSessionsQuerySchema } from './schema.js'

export async function listSessions(query: z.infer<typeof listSessionsQuerySchema>) {
  const where: Prisma.ClassSessionWhereInput = {
    ...(query.courseId ? { courseId: query.courseId } : {}),
    ...(query.countryCode ? { countryCode: query.countryCode } : {}),
    ...(query.language ? { language: query.language } : {}),
    ...(query.format ? { format: query.format } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.from || query.to
      ? { startDate: { ...(query.from ? { gte: query.from } : {}), ...(query.to ? { lte: query.to } : {}) } }
      : {}),
  }
  return prisma.classSession.findMany({
    where,
    orderBy: { startDate: 'asc' },
    include: { course: { select: { slug: true, titleFr: true, titleEn: true } }, trainer: true },
  })
}

export async function getSession(id: string) {
  const session = await prisma.classSession.findUnique({
    where: { id },
    include: { course: true, trainer: true },
  })
  if (!session) throw Errors.notFound('Session not found.')
  return session
}

export async function createSession(input: z.infer<typeof createSessionSchema>) {
  return prisma.classSession.create({
    data: { ...input, seatsAvailable: input.seatsAvailable ?? input.seatsTotal },
  })
}

export async function updateSession(id: string, input: z.infer<typeof updateSessionSchema>) {
  await getSession(id)
  return prisma.classSession.update({ where: { id }, data: input })
}

export async function deleteSession(id: string) {
  await getSession(id)
  await prisma.classSession.delete({ where: { id } })
}
