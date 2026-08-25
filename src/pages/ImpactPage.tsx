import { useTranslation } from 'react-i18next'
import { FolderKanban, Users2, TrendingUp, Image as ImageIcon } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { getStockPhoto } from '@/data/stockPhotos'

const SECTIONS = [
  { key: 'caseStudies', Icon: FolderKanban },
  { key: 'cohorts', Icon: Users2 },
  { key: 'results', Icon: TrendingUp },
] as const

const GALLERY_PHOTO_IDS = [30678211, 11798250, 19805876, 19579914]

export default function ImpactPage() {
  const { t } = useTranslation(['impact', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const heroPhoto = getStockPhoto(31820972)

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('impact')}
        alternates={getAlternatePaths('impact')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="relative overflow-hidden bg-navy-950 py-16">
        <img src={heroPhoto.url} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-brand-gradient opacity-90" />
        <Container className="relative">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-6 py-16 sm:grid-cols-2">
        {SECTIONS.map(({ key, Icon }) => (
          <div key={key} className="rounded-2xl border border-dashed border-line bg-white p-8">
            <Icon className="h-6 w-6 text-data-blue" aria-hidden />
            <h2 className="mt-3 font-bold text-navy-950">{t(`${key}.title`)}</h2>
            <p className="mt-2 text-sm text-ink-soft">{t(`${key}.empty`)}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-line bg-white p-8">
          <ImageIcon className="h-6 w-6 text-data-blue" aria-hidden />
          <h2 className="mt-3 font-bold text-navy-950">{t('gallery.title')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2" aria-hidden="true">
            {GALLERY_PHOTO_IDS.map((id) => (
              <img key={id} src={getStockPhoto(id).url} alt="" loading="lazy" className="h-24 w-full rounded-xl object-cover sm:h-28" />
            ))}
          </div>
        </div>
      </Container>
    </>
  )
}
