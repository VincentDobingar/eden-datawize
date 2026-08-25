export type Lang = 'fr' | 'en'
export const LANGS: Lang[] = ['fr', 'en']
export const DEFAULT_LANG: Lang = 'fr'

/**
 * Single source of truth for every localized URL in the site.
 * `:param` segments must stay identical (same param name) across both locales
 * so the router and hreflang generation can substitute them consistently.
 */
export const PAGE_PATHS = {
  home: { fr: '/fr', en: '/en' },
  courses: { fr: '/fr/formations', en: '/en/courses' },
  courseDetail: { fr: '/fr/formations/:slug', en: '/en/courses/:slug' },
  sessions: { fr: '/fr/calendrier-sessions', en: '/en/session-calendar' },
  enroll: { fr: '/fr/inscription', en: '/en/enroll' },
  corporate: { fr: '/fr/solutions-entreprises', en: '/en/corporate-solutions' },
  trainers: { fr: '/fr/formateurs', en: '/en/trainers' },
  impact: { fr: '/fr/realisations-impact', en: '/en/impact' },
  resources: { fr: '/fr/ressources', en: '/en/resources' },
  resourceDetail: { fr: '/fr/ressources/:slug', en: '/en/resources/:slug' },
  blog: { fr: '/fr/blog', en: '/en/blog' },
  blogDetail: { fr: '/fr/blog/:slug', en: '/en/blog/:slug' },
  events: { fr: '/fr/evenements-webinaires', en: '/en/events-webinars' },
  about: { fr: '/fr/a-propos', en: '/en/about' },
  faq: { fr: '/fr/faq', en: '/en/faq' },
  contact: { fr: '/fr/contact', en: '/en/contact' },
  learnerDashboard: { fr: '/fr/espace-apprenant', en: '/en/learner-space' },
  login: { fr: '/fr/connexion', en: '/en/login' },
  register: { fr: '/fr/creer-un-compte', en: '/en/register' },
  forgotPassword: { fr: '/fr/mot-de-passe-oublie', en: '/en/forgot-password' },
  resetPassword: { fr: '/fr/reinitialiser-mot-de-passe', en: '/en/reset-password' },
  verifyEmail: { fr: '/fr/verifier-email', en: '/en/verify-email' },
  admin: { fr: '/fr/administration', en: '/en/admin' },
  adminEnrollments: { fr: '/fr/administration/inscriptions', en: '/en/admin/enrollments' },
  adminCourses: { fr: '/fr/administration/formations', en: '/en/admin/courses' },
  adminCourseNew: { fr: '/fr/administration/formations/nouvelle', en: '/en/admin/courses/new' },
  adminCourseEdit: { fr: '/fr/administration/formations/:slug', en: '/en/admin/courses/:slug' },
  adminQuotes: { fr: '/fr/administration/devis', en: '/en/admin/quotes' },
  adminContact: { fr: '/fr/administration/messages', en: '/en/admin/messages' },
  adminNewsletter: { fr: '/fr/administration/newsletter', en: '/en/admin/newsletter' },
  adminBlog: { fr: '/fr/administration/blog', en: '/en/admin/blog' },
  adminBlogNew: { fr: '/fr/administration/blog/nouveau', en: '/en/admin/blog/new' },
  adminBlogEdit: { fr: '/fr/administration/blog/:slug', en: '/en/admin/blog/:slug' },
  adminResources: { fr: '/fr/administration/ressources', en: '/en/admin/resources' },
  adminResourceNew: { fr: '/fr/administration/ressources/nouvelle', en: '/en/admin/resources/new' },
  adminResourceEdit: { fr: '/fr/administration/ressources/:slug', en: '/en/admin/resources/:slug' },
  adminFaq: { fr: '/fr/administration/faq', en: '/en/admin/faq' },
  adminPartners: { fr: '/fr/administration/partenaires', en: '/en/admin/partners' },
  adminTestimonials: { fr: '/fr/administration/temoignages', en: '/en/admin/testimonials' },
  adminEvents: { fr: '/fr/administration/evenements', en: '/en/admin/events' },
  adminTrainers: { fr: '/fr/administration/formateurs', en: '/en/admin/trainers' },
  adminUsers: { fr: '/fr/administration/utilisateurs', en: '/en/admin/users' },
  adminSecurity: { fr: '/fr/administration/securite', en: '/en/admin/security' },
  legalPrivacy: { fr: '/fr/legal/confidentialite', en: '/en/legal/privacy-policy' },
  legalTerms: { fr: '/fr/legal/conditions-generales', en: '/en/legal/terms-and-conditions' },
  legalEnrollment: { fr: '/fr/legal/conditions-inscription', en: '/en/legal/enrollment-terms' },
  legalCancellation: { fr: '/fr/legal/politique-annulation', en: '/en/legal/cancellation-policy' },
  legalRefund: { fr: '/fr/legal/politique-remboursement', en: '/en/legal/refund-policy' },
  legalCookies: { fr: '/fr/legal/cookies', en: '/en/legal/cookie-policy' },
  legalNotice: { fr: '/fr/legal/mentions-legales', en: '/en/legal/legal-notice' },
} as const

export type PageKey = keyof typeof PAGE_PATHS

function fillParams(template: string, params?: Record<string, string>): string {
  if (!params) return template
  return Object.entries(params).reduce(
    (acc, [key, value]) => acc.replace(`:${key}`, value),
    template,
  )
}

export function getPath(key: PageKey, lang: Lang, params?: Record<string, string>): string {
  return fillParams(PAGE_PATHS[key][lang], params)
}

export function getAlternatePaths(
  key: PageKey,
  params?: Record<string, string>,
): Record<Lang, string> {
  return {
    fr: getPath(key, 'fr', params),
    en: getPath(key, 'en', params),
  }
}

/** Detect the page key + language matching a given pathname (used for the language switcher). */
export function matchPage(pathname: string): { key: PageKey; lang: Lang; params: Record<string, string> } | null {
  for (const key of Object.keys(PAGE_PATHS) as PageKey[]) {
    for (const lang of LANGS) {
      const template = PAGE_PATHS[key][lang]
      const templateParts = template.split('/').filter(Boolean)
      const pathParts = pathname.split('/').filter(Boolean)
      if (templateParts.length !== pathParts.length) continue
      const params: Record<string, string> = {}
      let matched = true
      for (let i = 0; i < templateParts.length; i++) {
        const tPart = templateParts[i]
        const pPart = pathParts[i]
        if (tPart.startsWith(':')) {
          params[tPart.slice(1)] = pPart
        } else if (tPart !== pPart) {
          matched = false
          break
        }
      }
      if (matched) return { key, lang, params }
    }
  }
  return null
}
