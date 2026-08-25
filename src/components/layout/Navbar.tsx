import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useLocalizedPath } from '@/hooks/useLang'
import { cn } from '@/lib/utils'
import type { PageKey } from '@/i18n/routes'

const NAV_ITEMS: { key: PageKey; labelKey: string }[] = [
  { key: 'home', labelKey: 'nav.home' },
  { key: 'courses', labelKey: 'nav.courses' },
  { key: 'corporate', labelKey: 'nav.corporate' },
  { key: 'resources', labelKey: 'nav.resources' },
  { key: 'about', labelKey: 'nav.about' },
  { key: 'contact', labelKey: 'nav.contact' },
]

export function Navbar() {
  const { t } = useTranslation('common')
  const path = useLocalizedPath()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-navy-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t('skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to={path('home')} className="flex shrink-0 items-center" aria-label={t('brand.name')}>
          <img
            src="/brand/lockup-horizontal-color.webp"
            alt={t('brand.name')}
            className="h-8 w-auto sm:h-9"
            width={290}
            height={96}
          />
        </Link>

        <nav aria-label={t('nav.menu')} className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const href = path(item.key)
            const active = location.pathname === href
            return (
              <Link
                key={item.key}
                to={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                  active ? 'text-data-blue' : 'text-ink hover:text-navy-950',
                )}
              >
                {t(item.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <Button to={path('enroll')} size="sm">
            {t('nav.enrollNow')}
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md p-2 text-navy-950 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t('nav.closeMenu') : t('nav.menu')}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white px-4 pb-6 pt-2 lg:hidden">
          <nav aria-label={t('nav.menu')} className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                to={path(item.key)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-ink hover:bg-surface hover:text-navy-950"
              >
                {t(item.labelKey)}
              </Link>
            ))}
            <Link
              to={path('learnerDashboard')}
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-medium text-ink hover:bg-surface hover:text-navy-950"
            >
              <GraduationCap className="h-4 w-4" aria-hidden />
              {t('nav.learnerSpace')}
            </Link>
          </nav>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <LanguageSwitcher />
            <Button to={path('enroll')} size="sm" onClick={() => setOpen(false)}>
              {t('nav.enrollNow')}
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
