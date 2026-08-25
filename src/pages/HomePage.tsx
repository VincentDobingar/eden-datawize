import { useTranslation } from 'react-i18next'
import { Seo, organizationJsonLd } from '@/lib/seo'
import { useLang } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { Hero } from '@/components/sections/Hero'
import { PhotoMarquee } from '@/components/sections/PhotoMarquee'
import { KeyStats } from '@/components/sections/KeyStats'
import { ExpertiseAreas } from '@/components/sections/ExpertiseAreas'
import { FeaturedCourses } from '@/components/sections/FeaturedCourses'
import { WhyUs } from '@/components/sections/WhyUs'
import { DeliveryModes } from '@/components/sections/DeliveryModes'
import { EnrollProcess } from '@/components/sections/EnrollProcess'
import { CorporateTeaser } from '@/components/sections/CorporateTeaser'
import { Testimonials } from '@/components/sections/Testimonials'
import { PartnersStrip } from '@/components/sections/PartnersStrip'
import { AfricaReach } from '@/components/sections/AfricaReach'
import { ResourcesTeaser } from '@/components/sections/ResourcesTeaser'
import { FinalCta } from '@/components/sections/FinalCta'

export default function HomePage() {
  const { t } = useTranslation('home')
  const lang = useLang()

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        lang={lang}
        path={lang === 'fr' ? '/fr' : '/en'}
        alternates={getAlternatePaths('home')}
        jsonLd={organizationJsonLd(lang)}
      />
      <Hero />
      <PhotoMarquee />
      <KeyStats />
      <ExpertiseAreas />
      <FeaturedCourses />
      <WhyUs />
      <DeliveryModes />
      <EnrollProcess />
      <CorporateTeaser />
      <Testimonials />
      <PartnersStrip />
      <AfricaReach />
      <ResourcesTeaser />
      <FinalCta />
    </>
  )
}
