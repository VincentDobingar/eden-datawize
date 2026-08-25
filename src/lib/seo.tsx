import { Head } from 'vite-react-ssg'
import type { Lang } from '@/i18n/routes'

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://www.eden-datawize.com'
export const SITE_NAME = 'Eden Datawize'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/brand/social-card.png`

interface SeoProps {
  title: string
  description: string
  lang: Lang
  path: string
  alternates?: Partial<Record<Lang, string>>
  type?: 'website' | 'article'
  image?: string
  noIndex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

/**
 * Centralised per-page SEO: title, description, canonical, hreflang alternates,
 * Open Graph / Twitter tags and JSON-LD structured data.
 */
export function Seo({
  title,
  description,
  lang,
  path,
  alternates,
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
  jsonLd,
}: SeoProps) {
  const url = `${SITE_URL}${path}`
  const jsonLdList = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return (
    <Head htmlAttributes={{ lang }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {alternates?.fr && <link rel="alternate" hrefLang="fr" href={`${SITE_URL}${alternates.fr}`} />}
      {alternates?.en && <link rel="alternate" hrefLang="en" href={`${SITE_URL}${alternates.en}`} />}
      {alternates?.fr && (
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${alternates.fr}`} />
      )}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={lang === 'fr' ? 'fr_FR' : 'en_US'} />
      {alternates?.[lang === 'fr' ? 'en' : 'fr'] && (
        <meta property="og:locale:alternate" content={lang === 'fr' ? 'en_US' : 'fr_FR'} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {jsonLdList.map((entry, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(entry)}
        </script>
      ))}
    </Head>
  )
}

export function organizationJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_NAME,
    alternateName: 'Eden Datawize',
    url: SITE_URL,
    logo: `${SITE_URL}/brand/lockup-horizontal-color.png`,
    slogan: lang === 'fr' ? 'Transformer les données. Éclairer les décisions.' : 'Transform Data. Empower Decisions.',
    areaServed: {
      '@type': 'Continent',
      name: 'Africa',
    },
    address: [
      { '@type': 'PostalAddress', addressCountry: 'TD' },
      { '@type': 'PostalAddress', addressCountry: 'RW' },
    ],
  }
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  }
}
