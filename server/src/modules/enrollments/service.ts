import type { Prisma } from '@prisma/client'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { generateReference } from '../../lib/reference.js'
import { sendMail } from '../../lib/mailer.js'
import { enrollmentConfirmationEmail } from '../../lib/emailTemplates.js'
import type { z } from 'zod'
import type { createEnrollmentSchema, updateEnrollmentSchema, listEnrollmentsQuerySchema } from './schema.js'

export async function createEnrollment(input: z.infer<typeof createEnrollmentSchema>) {
  const course = await prisma.course.findUnique({ where: { slug: input.courseSlug } })
  if (!course) throw Errors.notFound('Course not found.')

  const { acceptTerms: _acceptTerms, acceptEnrollmentTerms: _acceptEnrollmentTerms, courseSlug: _courseSlug, sessionId, ...rest } = input

  return prisma.$transaction(async (tx) => {
    let status: 'PENDING' | 'WAITLISTED' = 'PENDING'

    if (sessionId) {
      const session = await tx.classSession.findUnique({ where: { id: sessionId } })
      if (!session || session.courseId !== course.id) throw Errors.notFound('Session not found for this course.')

      if (session.seatsAvailable !== null && session.seatsAvailable <= 0) {
        status = 'WAITLISTED'
      } else if (session.seatsAvailable !== null) {
        await tx.classSession.update({
          where: { id: session.id },
          data: { seatsAvailable: { decrement: 1 } },
        })
      }
    }

    return tx.enrollment.create({
      data: {
        ...rest,
        sessionId,
        courseId: course.id,
        reference: generateReference('ENR'),
        status,
        amount: course.priceAmount ?? undefined,
        currency: course.priceCurrency ?? undefined,
      },
    })
  }).then(async (enrollment) => {
    const lang = enrollment.language === 'en' ? 'en' : 'fr'
    const courseTitle = lang === 'en' ? course.titleEn : course.titleFr
    const { subject, html, text } = enrollmentConfirmationEmail(lang, {
      firstName: enrollment.firstName,
      reference: enrollment.reference,
      courseTitle,
    })
    await sendMail({ to: enrollment.email, subject, html, text })
    return enrollment
  })
}

export async function listEnrollments(query: z.infer<typeof listEnrollmentsQuerySchema>) {
  const where: Prisma.EnrollmentWhereInput = {
    ...(query.courseId ? { courseId: query.courseId } : {}),
    ...(query.sessionId ? { sessionId: query.sessionId } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
    ...(query.countryCode ? { countryCode: query.countryCode } : {}),
  }
  return prisma.enrollment.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { course: { select: { slug: true, titleFr: true, titleEn: true } }, session: true, payments: true },
  })
}

export async function getEnrollment(id: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id },
    include: { course: true, session: true, payments: true },
  })
  if (!enrollment) throw Errors.notFound('Enrollment not found.')
  return enrollment
}

export async function getEnrollmentByReference(reference: string) {
  const enrollment = await prisma.enrollment.findUnique({ where: { reference } })
  if (!enrollment) throw Errors.notFound('Enrollment not found.')
  return enrollment
}

/** A learner's own enrollments, matched by account email — `Enrollment.userId` is never populated since the public enrollment form doesn't require auth. */
export async function listMyEnrollments(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } })
  if (!user) return []
  return prisma.enrollment.findMany({
    where: { email: user.email },
    orderBy: { createdAt: 'desc' },
    include: { course: { select: { slug: true, titleFr: true, titleEn: true } }, session: true },
  })
}

export async function updateEnrollment(id: string, input: z.infer<typeof updateEnrollmentSchema>) {
  await getEnrollment(id)
  return prisma.enrollment.update({ where: { id }, data: input })
}
