import type { ComponentType } from 'react'
import { Outlet } from 'react-router-dom'
import type { RouteRecord } from 'vite-react-ssg'
import { RootLayout } from '@/components/layout/RootLayout'
import RootRedirect from '@/pages/RootRedirect'
import NotFoundPage from '@/pages/NotFoundPage'
import HomePage from '@/pages/HomePage'
import CoursesPage from '@/pages/CoursesPage'
import CourseDetailPage, { getCourseStaticPaths } from '@/pages/CourseDetailPage'
import SessionsPage from '@/pages/SessionsPage'
import EnrollPage from '@/pages/EnrollPage'
import CorporatePage from '@/pages/CorporatePage'
import TrainersPage from '@/pages/TrainersPage'
import ImpactPage from '@/pages/ImpactPage'
import ResourcesPage from '@/pages/ResourcesPage'
import ResourceDetailPage, { getResourceStaticPaths } from '@/pages/ResourceDetailPage'
import BlogPage from '@/pages/BlogPage'
import BlogPostPage, { getBlogStaticPaths } from '@/pages/BlogPostPage'
import EventsPage from '@/pages/EventsPage'
import AboutPage from '@/pages/AboutPage'
import FaqPage from '@/pages/FaqPage'
import ContactPage from '@/pages/ContactPage'
import LoginPage from '@/pages/learner/LoginPage'
import RegisterPage from '@/pages/learner/RegisterPage'
import ForgotPasswordPage from '@/pages/learner/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/learner/ResetPasswordPage'
import VerifyEmailPage from '@/pages/learner/VerifyEmailPage'
import DashboardPage from '@/pages/learner/DashboardPage'
import { AdminLayout } from '@/components/admin/AdminLayout'
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminEnrollmentsPage from '@/pages/admin/AdminEnrollmentsPage'
import AdminCoursesPage from '@/pages/admin/AdminCoursesPage'
import AdminCourseFormPage, { getAdminCourseStaticPaths } from '@/pages/admin/AdminCourseFormPage'
import AdminQuotesPage from '@/pages/admin/AdminQuotesPage'
import AdminContactPage from '@/pages/admin/AdminContactPage'
import AdminNewsletterPage from '@/pages/admin/AdminNewsletterPage'
import AdminBlogPage from '@/pages/admin/AdminBlogPage'
import AdminBlogFormPage, { getAdminBlogStaticPaths } from '@/pages/admin/AdminBlogFormPage'
import AdminResourcesPage from '@/pages/admin/AdminResourcesPage'
import AdminResourceFormPage, { getAdminResourceStaticPaths } from '@/pages/admin/AdminResourceFormPage'
import AdminFaqPage from '@/pages/admin/AdminFaqPage'
import AdminPartnersPage from '@/pages/admin/AdminPartnersPage'
import AdminTestimonialsPage from '@/pages/admin/AdminTestimonialsPage'
import AdminEventsPage from '@/pages/admin/AdminEventsPage'
import AdminTrainersPage from '@/pages/admin/AdminTrainersPage'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'
import AdminSecurityPage from '@/pages/admin/AdminSecurityPage'
import { LegalPage, type LegalDocKey } from '@/pages/LegalPage'
import { PAGE_PATHS, LANGS, type PageKey, type Lang } from '@/i18n/routes'

function strip(p: string): string {
  return p.replace(/^\//, '')
}

const childSegment = (fullPath: string, parentPath: string) => fullPath.slice(parentPath.length + 1)

/** Shared shape for an admin content module with a list page + create/edit form page (mirrors adminCourses). */
function buildAdminCrudRoutes(
  lang: Lang,
  adminBase: string,
  opts: {
    baseKey: PageKey
    newKey: PageKey
    editKey: PageKey
    ListComponent: ComponentType
    FormComponent: ComponentType
    getStaticPaths?: () => string[]
  },
): RouteRecord {
  const base = strip(PAGE_PATHS[opts.baseKey][lang])
  return {
    path: childSegment(base, adminBase),
    element: <Outlet />,
    children: [
      { index: true, element: <opts.ListComponent /> },
      { path: childSegment(strip(PAGE_PATHS[opts.newKey][lang]), base), element: <opts.FormComponent /> },
      { path: childSegment(strip(PAGE_PATHS[opts.editKey][lang]), base), element: <opts.FormComponent />, getStaticPaths: opts.getStaticPaths },
    ],
  }
}

const SIMPLE_PAGES: Partial<Record<PageKey, ComponentType>> = {
  sessions: SessionsPage,
  enroll: EnrollPage,
  corporate: CorporatePage,
  trainers: TrainersPage,
  impact: ImpactPage,
  events: EventsPage,
  about: AboutPage,
  faq: FaqPage,
  contact: ContactPage,
  login: LoginPage,
  register: RegisterPage,
  forgotPassword: ForgotPasswordPage,
  resetPassword: ResetPasswordPage,
  verifyEmail: VerifyEmailPage,
  learnerDashboard: DashboardPage,
}

const LEGAL_ROUTES: { docKey: LegalDocKey; routeKey: PageKey }[] = [
  { docKey: 'privacy', routeKey: 'legalPrivacy' },
  { docKey: 'terms', routeKey: 'legalTerms' },
  { docKey: 'enrollment', routeKey: 'legalEnrollment' },
  { docKey: 'cancellation', routeKey: 'legalCancellation' },
  { docKey: 'refund', routeKey: 'legalRefund' },
  { docKey: 'cookies', routeKey: 'legalCookies' },
  { docKey: 'notice', routeKey: 'legalNotice' },
]

const children: RouteRecord[] = []

for (const lang of LANGS) {
  children.push({ path: strip(PAGE_PATHS.home[lang]), element: <HomePage /> })

  children.push({
    path: strip(PAGE_PATHS.courses[lang]),
    element: <Outlet />,
    children: [
      { index: true, element: <CoursesPage /> },
      { path: ':slug', element: <CourseDetailPage />, getStaticPaths: getCourseStaticPaths },
    ],
  })

  children.push({
    path: strip(PAGE_PATHS.resources[lang]),
    element: <Outlet />,
    children: [
      { index: true, element: <ResourcesPage /> },
      { path: ':slug', element: <ResourceDetailPage />, getStaticPaths: getResourceStaticPaths },
    ],
  })

  children.push({
    path: strip(PAGE_PATHS.blog[lang]),
    element: <Outlet />,
    children: [
      { index: true, element: <BlogPage /> },
      { path: ':slug', element: <BlogPostPage />, getStaticPaths: getBlogStaticPaths },
    ],
  })

  const adminBase = strip(PAGE_PATHS.admin[lang])
  children.push({
    path: adminBase,
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminEnrollments[lang]), adminBase), element: <AdminEnrollmentsPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminQuotes[lang]), adminBase), element: <AdminQuotesPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminContact[lang]), adminBase), element: <AdminContactPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminNewsletter[lang]), adminBase), element: <AdminNewsletterPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminFaq[lang]), adminBase), element: <AdminFaqPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminPartners[lang]), adminBase), element: <AdminPartnersPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminTestimonials[lang]), adminBase), element: <AdminTestimonialsPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminEvents[lang]), adminBase), element: <AdminEventsPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminTrainers[lang]), adminBase), element: <AdminTrainersPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminUsers[lang]), adminBase), element: <AdminUsersPage /> },
      { path: childSegment(strip(PAGE_PATHS.adminSecurity[lang]), adminBase), element: <AdminSecurityPage /> },
      buildAdminCrudRoutes(lang, adminBase, {
        baseKey: 'adminCourses', newKey: 'adminCourseNew', editKey: 'adminCourseEdit',
        ListComponent: AdminCoursesPage, FormComponent: AdminCourseFormPage, getStaticPaths: getAdminCourseStaticPaths,
      }),
      buildAdminCrudRoutes(lang, adminBase, {
        baseKey: 'adminBlog', newKey: 'adminBlogNew', editKey: 'adminBlogEdit',
        ListComponent: AdminBlogPage, FormComponent: AdminBlogFormPage, getStaticPaths: getAdminBlogStaticPaths,
      }),
      buildAdminCrudRoutes(lang, adminBase, {
        baseKey: 'adminResources', newKey: 'adminResourceNew', editKey: 'adminResourceEdit',
        ListComponent: AdminResourcesPage, FormComponent: AdminResourceFormPage, getStaticPaths: getAdminResourceStaticPaths,
      }),
    ],
  })

  for (const [key, Component] of Object.entries(SIMPLE_PAGES) as [PageKey, ComponentType][]) {
    children.push({ path: strip(PAGE_PATHS[key][lang]), element: <Component /> })
  }

  for (const { docKey, routeKey } of LEGAL_ROUTES) {
    children.push({ path: strip(PAGE_PATHS[routeKey][lang]), element: <LegalPage docKey={docKey} /> })
  }

  children.push({ path: `${strip(PAGE_PATHS.home[lang])}/*`, element: <NotFoundPage /> })
}

export const routes: RouteRecord[] = [
  { path: '/', element: <RootRedirect /> },
  { path: '/', element: <RootLayout />, children },
  { path: '*', element: <NotFoundPage /> },
]
