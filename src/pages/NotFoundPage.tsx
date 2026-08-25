import { useTranslation } from 'react-i18next'
import { Head } from 'vite-react-ssg'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { useLang, useLocalizedPath } from '@/hooks/useLang'

export default function NotFoundPage() {
  const { t } = useTranslation('common')
  const lang = useLang()
  const path = useLocalizedPath()

  return (
    <>
      <Head htmlAttributes={{ lang }}>
        <title>{t('notFound.title')} | Eden Datawize</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Container className="flex min-h-[50vh] flex-col items-center justify-center py-24 text-center">
        <p className="font-mono text-6xl font-bold text-line">404</p>
        <h1 className="mt-4 text-2xl font-bold text-navy-950">{t('notFound.title')}</h1>
        <p className="mt-2 max-w-md text-ink-soft">{t('notFound.body')}</p>
        <Button to={path('home')} className="mt-8">
          {t('notFound.cta')}
        </Button>
      </Container>
    </>
  )
}
