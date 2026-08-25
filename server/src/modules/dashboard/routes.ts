import { Router } from 'express'
import { asyncHandler } from '../../lib/asyncHandler.js'
import { requireAuth, requireRole, ADMIN_ROLES } from '../../middleware/auth.js'
import { prisma } from '../../lib/prisma.js'

export const dashboardRouter = Router()

dashboardRouter.get(
  '/',
  requireAuth,
  requireRole(...ADMIN_ROLES, 'ENROLLMENT_MANAGER', 'FINANCE_MANAGER'),
  asyncHandler(async (_req, res) => {
    const [
      enrollmentsByStatus,
      enrollmentsByCountry,
      enrollmentsByCourse,
      enrollmentsByFormat,
      enrollmentsByLanguage,
      pendingPayments,
      openQuotes,
      upcomingSessions,
      fullSessions,
      totalLearners,
    ] = await Promise.all([
      prisma.enrollment.groupBy({ by: ['status'], _count: true }),
      prisma.enrollment.groupBy({ by: ['countryCode'], _count: true, orderBy: { _count: { countryCode: 'desc' } }, take: 10 }),
      prisma.enrollment.groupBy({ by: ['courseId'], _count: true, orderBy: { _count: { courseId: 'desc' } }, take: 10 }),
      prisma.enrollment.groupBy({ by: ['format'], _count: true }),
      prisma.enrollment.groupBy({ by: ['language'], _count: true }),
      prisma.enrollment.count({ where: { paymentStatus: 'PENDING' } }),
      prisma.corporateQuoteRequest.count({ where: { status: { in: ['NEW', 'CONTACTED'] } } }),
      prisma.classSession.findMany({
        where: { startDate: { gte: new Date() }, status: { not: 'ARCHIVED' } },
        orderBy: { startDate: 'asc' },
        take: 10,
        include: { course: { select: { titleFr: true, titleEn: true, slug: true } } },
      }),
      prisma.classSession.count({ where: { status: 'FULL' } }),
      prisma.user.count({ where: { role: 'LEARNER' } }),
    ])

    const courseIds = enrollmentsByCourse.map((c) => c.courseId)
    const courses = await prisma.course.findMany({
      where: { id: { in: courseIds } },
      select: { id: true, titleFr: true, titleEn: true, slug: true },
    })
    const courseById = new Map(courses.map((c) => [c.id, c]))

    res.json({
      totalLearners,
      enrollmentsByStatus,
      enrollmentsByCountry,
      enrollmentsByFormat,
      enrollmentsByLanguage,
      topCourses: enrollmentsByCourse.map((c) => ({ course: courseById.get(c.courseId), count: c._count })),
      alerts: {
        pendingPayments,
        openCorporateQuotes: openQuotes,
        fullSessions,
      },
      upcomingSessions,
    })
  }),
)
