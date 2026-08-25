import { useTranslation } from 'react-i18next'
import { Sparkles, Target, ShieldCheck, Users2, MapPin, Globe2, Briefcase, HeartHandshake } from 'lucide-react'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { getStockPhoto } from '@/data/stockPhotos'

const VALUE_ICONS = { excellence: Sparkles, impact: Target, accessibility: Users2, integrity: ShieldCheck } as const

export default function AboutPage() {
  const { t } = useTranslation(['about', 'common'])
  const lang = useLang()
  const path = useLocalizedPath()
  const photo = getStockPhoto(20209020)

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={path('about')}
        alternates={getAlternatePaths('about')}
        jsonLd={organizationJsonLd(lang)}
      />

      <section className="relative overflow-hidden bg-navy-950 py-16">
        <img src={photo.url} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-brand-gradient opacity-90" />
        <Container className="relative">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{t('hero.title')}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t('hero.description')}</p>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-6 py-16 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-bold text-navy-950">{t('mission.title')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('mission.body')}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-bold text-navy-950">{t('vision.title')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('vision.body')}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-bold text-navy-950">{t('story.title')}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t('story.body')}</p>
        </div>
      </Container>

      <section className="bg-white py-16">
        <Container>
          <SectionHeading align="center" title={t('values.title')} className="mx-auto" />
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-6 lg:grid-cols-4">
            {(Object.keys(VALUE_ICONS) as (keyof typeof VALUE_ICONS)[]).map((key) => {
              const Icon = VALUE_ICONS[key]
              return (
                <div key={key} className="text-center">
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient-soft text-data-blue">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-navy-950">{t(`values.items.${key}.title`)}</h3>
                  <p className="mt-1 text-xs text-ink-soft">{t(`values.items.${key}.description`)}</p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionHeading eyebrow={t('approach.title')} title={t('approach.body')} />
        </Container>
      </section>

      <section className="bg-navy-950 py-16 text-white">
        <Container>
          <SectionHeading
            align="center"
            title={t('panafrican.title')}
            description={<span className="text-white/70">{t('panafrican.body')}</span>}
            className="mx-auto [&_h2]:text-white"
          />
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { key: 'chad', Icon: MapPin },
              { key: 'rwanda', Icon: MapPin },
              { key: 'africa', Icon: Globe2 },
            ].map(({ key, Icon }) => (
              <div key={key} className="rounded-2xl border border-white/15 bg-white/5 p-6 text-center">
                <Icon className="mx-auto h-6 w-6 text-turquoise-light" aria-hidden />
                <h3 className="mt-3 font-bold text-white">{t(`panafrican.${key}.title`)}</h3>
                <p className="mt-1.5 text-sm text-white/70">{t(`panafrican.${key}.description`)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <SectionHeading align="center" title={t('commitments.title')} className="mx-auto" />
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-6">
              <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-data-blue" aria-hidden />
              <div>
                <h3 className="font-bold text-navy-950">{t('commitments.employability.title')}</h3>
                <p className="mt-1 text-sm text-ink-soft">{t('commitments.employability.description')}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-6">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-turquoise" aria-hidden />
              <div>
                <h3 className="font-bold text-navy-950">{t('commitments.inclusion.title')}</h3>
                <p className="mt-1 text-sm text-ink-soft">{t('commitments.inclusion.description')}</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-16">
        <Container className="grid grid-cols-1 gap-10 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-navy-950">{t('team.title')}</h2>
            <p className="mt-2 text-sm text-ink-soft">{t('team.empty')}</p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy-950">{t('partners.title')}</h2>
            <p className="mt-2 text-sm text-ink-soft">{t('partners.empty')}</p>
          </div>
        </Container>
      </section>
    </>
  )
}
