import { useTranslation } from 'react-i18next'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, GraduationCap, FileText, Mail, Send, Newspaper, BookOpen, HelpCircle, Handshake, Quote, CalendarDays, Award, LogOut, ShieldAlert, UserCog, KeyRound } from 'lucide-react'
import { useLocalizedPath } from '@/hooks/useLang'
import { useAuth, ADMIN_PORTAL_ROLES } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { key: 'admin' as const, icon: LayoutDashboard, labelKey: 'nav.dashboard', matchPrefix: false },
  { key: 'adminEnrollments' as const, icon: Users, labelKey: 'nav.enrollments', matchPrefix: false },
  { key: 'adminCourses' as const, icon: GraduationCap, labelKey: 'nav.courses', matchPrefix: true },
  { key: 'adminQuotes' as const, icon: FileText, labelKey: 'nav.quotes', matchPrefix: false },
  { key: 'adminContact' as const, icon: Mail, labelKey: 'nav.contact', matchPrefix: false },
  { key: 'adminNewsletter' as const, icon: Send, labelKey: 'nav.newsletter', matchPrefix: false },
  { key: 'adminBlog' as const, icon: Newspaper, labelKey: 'nav.blog', matchPrefix: true },
  { key: 'adminResources' as const, icon: BookOpen, labelKey: 'nav.resources', matchPrefix: true },
  { key: 'adminFaq' as const, icon: HelpCircle, labelKey: 'nav.faq', matchPrefix: false },
  { key: 'adminPartners' as const, icon: Handshake, labelKey: 'nav.partners', matchPrefix: false },
  { key: 'adminTestimonials' as const, icon: Quote, labelKey: 'nav.testimonials', matchPrefix: false },
  { key: 'adminEvents' as const, icon: CalendarDays, labelKey: 'nav.events', matchPrefix: false },
  { key: 'adminTrainers' as const, icon: Award, labelKey: 'nav.trainers', matchPrefix: false },
  { key: 'adminUsers' as const, icon: UserCog, labelKey: 'nav.users', matchPrefix: false, roles: ['SUPER_ADMIN', 'ADMIN'] },
  { key: 'adminSecurity' as const, icon: KeyRound, labelKey: 'nav.security', matchPrefix: false },
]

export function AdminLayout() {
  const { t } = useTranslation('admin')
  const path = useLocalizedPath()
  const location = useLocation()
  const navigate = useNavigate()
  const auth = useAuth()

  if (auth.isLoading) {
    return (
      <Container className="py-24 text-center text-sm text-ink-soft">
        {t('guard.loading')}
      </Container>
    )
  }

  if (!auth.user) {
    return (
      <Container className="max-w-md py-24 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-data-blue" aria-hidden />
        <p className="mt-4 text-sm text-ink-soft">{t('guard.forbiddenBody')}</p>
        <Button to={`${path('login')}?redirect=${encodeURIComponent(location.pathname)}`} className="mt-6">
          {t('guard.loginCta')}
        </Button>
      </Container>
    )
  }

  const user = auth.user

  if (!ADMIN_PORTAL_ROLES.includes(user.role)) {
    return (
      <Container className="max-w-md py-24 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-danger" aria-hidden />
        <h1 className="mt-4 text-xl font-bold text-navy-950">{t('guard.forbiddenTitle')}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t('guard.forbiddenBody')}</p>
      </Container>
    )
  }

  return (
    <Container className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(user.role)).map(({ key, icon: Icon, labelKey, matchPrefix }) => {
            const href = path(key)
            const active = matchPrefix ? location.pathname.startsWith(href) : location.pathname === href
            return (
              <Link
                key={key}
                to={href}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-navy-950 text-white' : 'text-navy-950 hover:bg-navy-950/5',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {t(labelKey)}
              </Link>
            )
          })}
          <button
            type="button"
            className="flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-ink-soft hover:bg-navy-950/5"
            onClick={async () => {
              await auth.logout()
              navigate(path('login'))
            }}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden />
            {t('nav.logout')}
          </button>
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </Container>
  )
}
