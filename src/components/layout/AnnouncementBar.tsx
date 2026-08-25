import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

const DISMISS_KEY = 'edw_announcement_dismissed'

/** Administrable via the `home.announcement` translation keys (back-office wiring pending). */
export function AnnouncementBar() {
  const { t } = useTranslation('home')
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    try {
      setVisible(window.localStorage.getItem(DISMISS_KEY) !== '1')
    } catch {
      /* ignore */
    }
  }, [])

  const text = t('announcement.text')
  if (!visible || !text) return null

  return (
    <div className="relative bg-brand-gradient text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-10 py-2.5 text-center text-sm font-medium">
        <span>{text}</span>
        <button
          type="button"
          aria-label="close"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-white/15"
          onClick={() => {
            setVisible(false)
            try {
              window.localStorage.setItem(DISMISS_KEY, '1')
            } catch {
              /* ignore */
            }
          }}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
