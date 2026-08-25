import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Mail, MapPin, Phone } from 'lucide-react'
import { useLocalizedPath } from '@/hooks/useLang'
import { Container } from '@/components/ui/Container'
import { NewsletterForm } from '@/components/sections/NewsletterForm'
import { LanguageSwitcher } from './LanguageSwitcher'
import type { PageKey } from '@/i18n/routes'

const NAV_LINKS: PageKey[] = ['home', 'courses', 'corporate', 'trainers', 'about', 'contact']
const RESOURCE_LINKS: PageKey[] = ['resources', 'blog', 'events', 'faq', 'sessions']
const LEGAL_LINKS: { key: PageKey; labelKey: string }[] = [
  { key: 'legalPrivacy', labelKey: 'footer.legalLinks.privacy' },
  { key: 'legalTerms', labelKey: 'footer.legalLinks.terms' },
  { key: 'legalEnrollment', labelKey: 'footer.legalLinks.enrollment' },
  { key: 'legalCancellation', labelKey: 'footer.legalLinks.cancellation' },
  { key: 'legalRefund', labelKey: 'footer.legalLinks.refund' },
  { key: 'legalCookies', labelKey: 'footer.legalLinks.cookies' },
  { key: 'legalNotice', labelKey: 'footer.legalLinks.legalNotice' },
]

const NAV_LABELS: Record<string, string> = {
  home: 'nav.home',
  courses: 'nav.courses',
  corporate: 'nav.corporate',
  trainers: 'nav.trainers',
  about: 'nav.about',
  contact: 'nav.contact',
  resources: 'nav.resources',
  blog: 'nav.blog',
  events: 'nav.events',
  faq: 'nav.faq',
  sessions: 'nav.sessions',
}

export function Footer() {
  const { t } = useTranslation(['common', 'home', 'contact'])
  const path = useLocalizedPath()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-line bg-navy-950 text-white">
      <Container className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2 lg:col-span-2">
          <img src="/brand/lockup-horizontal-white.webp" alt={t('brand.name')} className="h-9 w-auto" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{t('footer.about')}</p>
          <div className="mt-6 max-w-sm">
            <p className="mb-2 text-sm font-semibold">{t('newsletter.title')}</p>
            <NewsletterForm variant="dark" />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/50">{t('footer.navigationTitle')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_LINKS.map((key) => (
              <li key={key}>
                <Link to={path(key)} className="text-white/80 hover:text-turquoise-light">
                  {t(NAV_LABELS[key])}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/50">{t('footer.resourcesTitle')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {RESOURCE_LINKS.map((key) => (
              <li key={key}>
                <Link to={path(key)} className="text-white/80 hover:text-turquoise-light">
                  {t(NAV_LABELS[key])}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white/50">{t('footer.contactTitle')}</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-light" aria-hidden />
              <div className="flex flex-col">
                {(t('info.phoneValues', { ns: 'contact', returnObjects: true }) as string[]).map((value) => (
                  <span key={value}>{value}</span>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-light" aria-hidden />
              <span>{t('info.emailValue', { ns: 'contact' })}</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turquoise-light" aria-hidden />
              <span>{t('info.addressValue', { ns: 'contact' })}</span>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-4">
          <p className="text-center text-xs font-semibold uppercase tracking-wide text-white/50">
            {t('footer.priorityMarkets')}: {t('priorityCountries.td')} · {t('priorityCountries.rw')}
          </p>
          <p className="text-center text-xs text-white/40">{t('footer.onlineNote')}</p>
        </Container>
      </div>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-xs text-white/50">
            © {year} {t('brand.name')}. {t('footer.rightsReserved')}
          </p>
          <nav aria-label={t('footer.legalTitle')} className="flex flex-wrap justify-center gap-x-4 gap-y-1.5">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.key} to={path(l.key)} className="text-xs text-white/60 hover:text-turquoise-light">
                {t(l.labelKey)}
              </Link>
            ))}
          </nav>
          <LanguageSwitcher className="!border-white/20 !bg-white/5 [&_a]:!text-white/70" />
        </Container>
      </div>
    </footer>
  )
}
