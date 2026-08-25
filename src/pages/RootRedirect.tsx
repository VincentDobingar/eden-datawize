import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { Head } from 'vite-react-ssg'
import { PAGE_PATHS } from '@/i18n/routes'
import { getStoredLang } from '@/components/layout/LanguageSwitcher'
import { SITE_URL } from '@/lib/seo'

const frHome = PAGE_PATHS.home.fr
const enHome = PAGE_PATHS.home.en

/**
 * "/" has no language of its own. We statically prerender a redirect to the
 * default locale (French — Chad is the primary market) with a <meta http-equiv="refresh">
 * fallback for crawlers/no-JS clients, and let the browser redirect instantly to the
 * visitor's previously chosen language when one is stored.
 */
export default function RootRedirect() {
  const target = (typeof window !== 'undefined' && getStoredLang() === 'en') ? enHome : frHome

  useEffect(() => {
    const stored = getStoredLang()
    if (stored === 'en' && window.location.pathname !== enHome) {
      window.location.replace(enHome)
    }
  }, [])

  return (
    <>
      <Head>
        <title>{'Eden Datawize'}</title>
        <meta httpEquiv="refresh" content={`0;url=${target}`} />
        <link rel="canonical" href={`${SITE_URL}${frHome}`} />
        <link rel="alternate" hrefLang="fr" href={`${SITE_URL}${frHome}`} />
        <link rel="alternate" hrefLang="en" href={`${SITE_URL}${enHome}`} />
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${frHome}`} />
      </Head>
      <Navigate to={target === enHome ? enHome : frHome} replace />
      <noscript>
        <p>
          <a href={frHome}>Français</a> · <a href={enHome}>English</a>
        </p>
      </noscript>
    </>
  )
}
