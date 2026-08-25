import type { BlogPost } from './types'

export const blogPosts: BlogPost[] = [
  {
    slug: 'competences-data-recherchees-2026',
    title: { fr: 'Quelles compétences data seront les plus recherchées en 2026 ?', en: 'Which Data Skills Will Be Most in Demand in 2026?' },
    summary: {
      fr: 'Tour d’horizon des compétences techniques et analytiques que recherchent aujourd’hui les employeurs et organisations.',
      en: 'An overview of the technical and analytical skills employers and organisations are looking for today.',
    },
    content: {
      fr: 'Au-delà des outils, ce sont les compétences transversales qui font la différence : savoir poser la bonne question avant d’ouvrir un tableur, structurer un raisonnement analytique, et communiquer un résultat à un public non technique. Sur le plan technique, la maîtrise combinée d’un outil de visualisation (comme Power BI), d’un langage de requête (SQL) et d’un langage de programmation orienté données (Python ou R) reste la combinaison la plus recherchée, quel que soit le secteur.',
      en: 'Beyond the tools, it is cross-cutting skills that make the difference: knowing how to ask the right question before opening a spreadsheet, structuring analytical reasoning, and communicating a result to a non-technical audience. On the technical side, the combined mastery of a visualization tool (such as Power BI), a query language (SQL) and a data-oriented programming language (Python or R) remains the most sought-after combination, across sectors.',
    },
    publishedAt: '2025-12-02',
    readTimeMinutes: 5,
    author: 'Équipe Eden Datawize',
    tags: ['carrière', 'compétences'],
  },
  {
    slug: 'donnees-fiables-decisions-organisations',
    title: { fr: 'Des données fiables pour des décisions plus sûres', en: 'Reliable Data for Safer Decisions' },
    summary: {
      fr: 'Pourquoi la qualité des données est un enjeu stratégique avant même d’être un enjeu technique.',
      en: 'Why data quality is a strategic issue before it is even a technical one.',
    },
    content: {
      fr: 'Une organisation peut disposer des meilleurs outils d’analyse sans jamais en tirer une décision fiable, si les données à la source sont incomplètes ou incohérentes. La qualité des données commence par la définition claire de ce qui est collecté, par qui, et selon quelle fréquence — bien avant l’étape de visualisation. Investir dans la gouvernance des données en amont évite des heures de correction en aval.',
      en: 'An organisation can have the best analytics tools and still never derive a reliable decision from them, if the underlying data is incomplete or inconsistent. Data quality starts with clearly defining what is collected, by whom, and how often — long before the visualization stage. Investing in data governance upstream saves hours of correction downstream.',
    },
    publishedAt: '2025-11-15',
    readTimeMinutes: 4,
    author: 'Équipe Eden Datawize',
    tags: ['qualité des données', 'gouvernance'],
  },
  {
    slug: 'passer-excel-power-bi',
    title: { fr: 'Passer d’Excel à Power BI : par où commencer ?', en: 'Moving from Excel to Power BI: Where to Start?' },
    summary: {
      fr: 'Les étapes concrètes pour faire évoluer son reporting Excel vers des tableaux de bord Power BI.',
      en: 'The concrete steps to evolve your Excel reporting into Power BI dashboards.',
    },
    content: {
      fr: 'La transition d’Excel vers Power BI ne consiste pas à recréer son classeur existant sous une autre forme. Elle commence par une question : quelles décisions ce rapport doit-il permettre de prendre, et à quelle fréquence ? Une fois cette question posée, la modélisation des données (plutôt qu’un simple copier-coller de feuilles Excel) devient la base d’un tableau de bord réellement exploitable, actualisable automatiquement et partageable en toute sécurité.',
      en: 'Moving from Excel to Power BI is not about recreating your existing workbook in a different form. It starts with a question: what decisions should this report enable, and how often? Once that question is answered, proper data modelling — rather than simply copying Excel sheets across — becomes the foundation of a dashboard that is genuinely usable, automatically refreshable, and securely shareable.',
    },
    publishedAt: '2025-10-05',
    readTimeMinutes: 6,
    author: 'Équipe Eden Datawize',
    tags: ['power bi', 'excel', 'business intelligence'],
  },
]

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug)
}
