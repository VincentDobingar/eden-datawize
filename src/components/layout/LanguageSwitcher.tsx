import { useLocation, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { matchPage, getPath, LANGS, type Lang } from '@/i18n/routes'
import { cn } from '@/lib/utils'

const LANG_STORAGE_KEY = 'edw_lang'

export function persistLang(lang: Lang) {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang)
    } catch {
      /* storage unavailable (private mode) — non-blocking */
    }
  }
}

export function getStoredLang(): Lang | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(LANG_STORAGE_KEY)
    return value === 'fr' || value === 'en' ? value : null
  } catch {
    return null
  }
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const location = useLocation()
  const { t } = useTranslation('common')
  const match = matchPage(location.pathname)

  return (
    <div className={cn('inline-flex items-center rounded-full border border-line bg-white p-0.5', className)} role="group" aria-label={t('lang.selectLanguage')}>
      {LANGS.map((lang) => {
        const targetPath = match ? getPath(match.key, lang, match.params) : `/${lang}`
        const active = match?.lang === lang
        return (
          <Link
            key={lang}
            to={targetPath}
            onClick={() => persistLang(lang)}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide transition-colors',
              active ? 'bg-navy-950 text-white' : 'text-ink-soft hover:text-navy-950',
            )}
          >
            {lang}
          </Link>
        )
      })}
    </div>
  )
}
