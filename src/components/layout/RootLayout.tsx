import { useMemo } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { I18nextProvider } from 'react-i18next'
import { createI18nInstance } from '@/i18n/config'
import { matchPage, DEFAULT_LANG } from '@/i18n/routes'
import { AuthProvider } from '@/hooks/useAuth'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { AnnouncementBar } from './AnnouncementBar'

/**
 * Owns the per-page i18next instance. A fresh instance is created per render
 * (keyed by the language resolved from the URL) instead of using a shared module-level
 * singleton, because vite-react-ssg renders many routes in the same Node process and
 * a shared mutable `i18n.language` would race across concurrent SSG page renders.
 */
export function RootLayout() {
  const location = useLocation()
  const lang = matchPage(location.pathname)?.lang ?? DEFAULT_LANG
  const i18n = useMemo(() => createI18nInstance(lang), [lang])

  return (
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <AnnouncementBar />
          <Navbar />
          <main id="main-content" className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </I18nextProvider>
  )
}
