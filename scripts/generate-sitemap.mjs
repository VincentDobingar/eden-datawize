// Walks dist/fr and dist/en for prerendered pages and emits sitemap.xml + robots.txt.
// Run after `npm run build` (see package.json "sitemap" script).
//
// Static page pairs are declared here (kept in sync with src/i18n/routes.ts PAGE_PATHS)
// rather than imported, because this script runs as plain Node after the TS build —
// dynamic (slug-based) pages are instead paired automatically by scanning dist/, since
// course/resource/blog slugs are identical across both locales in this build.
import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const SITE_URL = process.env.VITE_SITE_URL ?? 'https://www.eden-datawize.com'
const DIST = join(process.cwd(), 'dist')

// [fr path, en path] — excludes auth/admin/enroll flows, which are deliberately not indexed.
const STATIC_PAIRS = [
  ['/fr', '/en'],
  ['/fr/formations', '/en/courses'],
  ['/fr/calendrier-sessions', '/en/session-calendar'],
  ['/fr/solutions-entreprises', '/en/corporate-solutions'],
  ['/fr/formateurs', '/en/trainers'],
  ['/fr/realisations-impact', '/en/impact'],
  ['/fr/ressources', '/en/resources'],
  ['/fr/blog', '/en/blog'],
  ['/fr/evenements-webinaires', '/en/events-webinars'],
  ['/fr/a-propos', '/en/about'],
  ['/fr/faq', '/en/faq'],
  ['/fr/contact', '/en/contact'],
  ['/fr/legal/confidentialite', '/en/legal/privacy-policy'],
  ['/fr/legal/conditions-generales', '/en/legal/terms-and-conditions'],
  ['/fr/legal/conditions-inscription', '/en/legal/enrollment-terms'],
  ['/fr/legal/politique-annulation', '/en/legal/cancellation-policy'],
  ['/fr/legal/politique-remboursement', '/en/legal/refund-policy'],
  ['/fr/legal/cookies', '/en/legal/cookie-policy'],
  ['/fr/legal/mentions-legales', '/en/legal/legal-notice'],
]

// [fr segment, en segment] for slug-based sections that live under a translated base path.
const DYNAMIC_SECTIONS = [
  ['/fr/formations', '/en/courses'],
  ['/fr/ressources', '/en/resources'],
  ['/fr/blog', '/en/blog'],
]

if (!existsSync(DIST)) {
  console.error('dist/ not found — run "npm run build" first.')
  process.exit(1)
}

function listSlugs(routeBase) {
  const dir = join(DIST, ...routeBase.split('/').filter(Boolean))
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((entry) => statSync(join(dir, entry)).isDirectory())
}

const entries = []

for (const [fr, en] of STATIC_PAIRS) {
  entries.push({ fr, en })
}

for (const [frBase, enBase] of DYNAMIC_SECTIONS) {
  const frSlugs = new Set(listSlugs(frBase))
  const enSlugs = new Set(listSlugs(enBase))
  for (const slug of frSlugs) {
    if (enSlugs.has(slug)) {
      entries.push({ fr: `${frBase}/${slug}`, en: `${enBase}/${slug}` })
    } else {
      entries.push({ fr: `${frBase}/${slug}` })
    }
  }
  for (const slug of enSlugs) {
    if (!frSlugs.has(slug)) entries.push({ en: `${enBase}/${slug}` })
  }
}

function urlBlock(loc, alt) {
  const links = []
  if (alt?.fr) links.push(`    <xhtml:link rel="alternate" hreflang="fr" href="${SITE_URL}${alt.fr}" />`)
  if (alt?.en) links.push(`    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${alt.en}" />`)
  return `  <url>\n    <loc>${SITE_URL}${loc}</loc>\n${links.join('\n')}${links.length ? '\n' : ''}  </url>`
}

const urls = entries
  .flatMap(({ fr, en }) => {
    const blocks = []
    if (fr) blocks.push(urlBlock(fr, { fr, en }))
    if (en) blocks.push(urlBlock(en, { fr, en }))
    return blocks
  })
  .join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`

writeFileSync(join(DIST, 'sitemap.xml'), sitemap)

const robots = `User-agent: *
Allow: /
Disallow: /fr/connexion
Disallow: /en/login
Disallow: /fr/creer-un-compte
Disallow: /en/register
Disallow: /fr/espace-apprenant
Disallow: /en/learner-space
Disallow: /fr/administration
Disallow: /en/admin
Disallow: /fr/inscription
Disallow: /en/enroll
Disallow: /fr/mot-de-passe-oublie
Disallow: /en/forgot-password
Disallow: /fr/reinitialiser-mot-de-passe
Disallow: /en/reset-password

Sitemap: ${SITE_URL}/sitemap.xml
`

writeFileSync(join(DIST, 'robots.txt'), robots)

console.log(`sitemap.xml written with ${entries.length * 2} URL entries, robots.txt written.`)
