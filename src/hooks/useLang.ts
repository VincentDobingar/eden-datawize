import { useLocation } from 'react-router-dom'
import { matchPage, DEFAULT_LANG, getPath, type Lang, type PageKey } from '@/i18n/routes'

/** Derives the current language strictly from the URL (never from browser auto-detection),
 * so SSG renders and client hydration always agree on which language a page is. */
export function useLang(): Lang {
  const location = useLocation()
  return matchPage(location.pathname)?.lang ?? DEFAULT_LANG
}

export function useLocalizedPath() {
  const lang = useLang()
  return (key: PageKey, params?: Record<string, string>) => getPath(key, lang, params)
}
