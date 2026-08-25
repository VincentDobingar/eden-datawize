import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths, type PageKey } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { formatDate } from '@/lib/format'

export type LegalDocKey = 'privacy' | 'terms' | 'enrollment' | 'cancellation' | 'refund' | 'cookies' | 'notice'

const ROUTE_KEY: Record<LegalDocKey, PageKey> = {
  privacy: 'legalPrivacy',
  terms: 'legalTerms',
  enrollment: 'legalEnrollment',
  cancellation: 'legalCancellation',
  refund: 'legalRefund',
  cookies: 'legalCookies',
  notice: 'legalNotice',
}

interface LegalSection {
  heading: string
  body: string
}

export function LegalPage({ docKey }: { docKey: LegalDocKey }) {
  const { t } = useTranslation('legal')
  const lang = useLang()
  const path = useLocalizedPath()
  const routeKey = ROUTE_KEY[docKey]
  const sections = t(`${docKey}.sections`, { returnObjects: true }) as LegalSection[]

  return (
    <>
      <Seo
        title={t(`${docKey}.meta.title`)}
        description={t(`${docKey}.meta.description`)}
        lang={lang}
        path={path(routeKey)}
        alternates={getAlternatePaths(routeKey)}
      />

      <Container className="max-w-2xl py-16">
        <h1 className="text-3xl font-extrabold text-navy-950">{t(`${docKey}.title`)}</h1>
        <p className="mt-2 text-xs text-ink-soft">{t('lastUpdated')}: {formatDate(new Date().toISOString(), lang)}</p>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-warning/10 px-4 py-3 text-xs text-[#8a5a12]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {t('disclaimer')}
        </div>

        <p className="mt-6 text-sm leading-relaxed text-ink-soft">{t(`${docKey}.intro`)}</p>

        <div className="mt-8 space-y-6">
          {sections.map((section, i) => (
            <section key={i}>
              <h2 className="font-bold text-navy-950">{section.heading}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{section.body}</p>
            </section>
          ))}
        </div>
      </Container>
    </>
  )
}
