import type { Resource } from './types'

export const resources: Resource[] = [
  {
    slug: 'choisir-bon-graphique-tableau-de-bord',
    category: 'guide',
    title: { fr: 'Comment choisir le bon graphique pour votre tableau de bord', en: 'How to Choose the Right Chart for Your Dashboard' },
    summary: {
      fr: 'Un guide pratique pour associer chaque type de donnée au visuel le plus lisible et le plus utile.',
      en: 'A practical guide to matching each type of data with the clearest, most useful visual.',
    },
    content: {
      fr: 'Le bon graphique dépend avant tout de la question à laquelle vous répondez. Pour comparer des catégories, un graphique à barres reste le plus lisible. Pour montrer une évolution dans le temps, la courbe s’impose. Pour une répartition, mieux vaut souvent un graphique en barres empilées qu’un camembert, plus difficile à lire au-delà de trois ou quatre catégories. Évitez la surcharge : chaque visuel doit répondre à une seule question clairement posée, avec un titre qui énonce le message plutôt que le simple nom des données.',
      en: 'The right chart depends first on the question you are answering. To compare categories, a bar chart remains the most readable option. To show change over time, a line chart is the natural choice. For a breakdown, stacked bars are often clearer than a pie chart, which becomes hard to read beyond three or four categories. Avoid clutter: every visual should answer one clearly stated question, with a title that states the takeaway rather than just the data label.',
    },
    publishedAt: '2025-11-04',
    readTimeMinutes: 6,
    tags: ['visualisation', 'powerbi', 'excel'],
  },
  {
    slug: 'nettoyage-donnees-erreurs-frequentes',
    category: 'article',
    title: { fr: 'Nettoyage de données : les erreurs les plus fréquentes', en: 'Data Cleaning: The Most Common Mistakes' },
    summary: {
      fr: 'Les pièges classiques qui faussent une analyse dès l’étape de préparation des données.',
      en: 'Classic pitfalls that skew an analysis right from the data preparation stage.',
    },
    content: {
      fr: 'Une analyse n’est jamais meilleure que les données qui l’alimentent. Parmi les erreurs les plus courantes : ignorer les valeurs manquantes au lieu de décider explicitement comment les traiter, confondre valeur nulle et valeur zéro, ou encore fusionner des jeux de données sans vérifier la cohérence des clés. Le nettoyage de données n’est pas une étape annexe : documentez chaque transformation appliquée, afin que votre analyse reste reproductible et vérifiable.',
      en: 'An analysis is never better than the data feeding it. Among the most common mistakes: ignoring missing values instead of explicitly deciding how to handle them, confusing null with zero, or merging datasets without checking key consistency. Data cleaning is not a side step — document every transformation you apply, so your analysis stays reproducible and verifiable.',
    },
    publishedAt: '2025-10-18',
    readTimeMinutes: 5,
    tags: ['qualité des données', 'python', 'excel'],
  },
  {
    slug: 'dax-mesures-vs-colonnes-calculees',
    category: 'tutorial',
    title: { fr: 'DAX : quand utiliser une mesure plutôt qu’une colonne calculée', en: 'DAX: When to Use a Measure Instead of a Calculated Column' },
    summary: {
      fr: 'Un repère simple pour éviter l’erreur la plus fréquente des débutants sur Power BI.',
      en: 'A simple rule of thumb to avoid the most common beginner mistake in Power BI.',
    },
    content: {
      fr: 'En DAX, une colonne calculée est évaluée ligne par ligne et stockée dans le modèle, tandis qu’une mesure est calculée à la volée selon le contexte de filtre du visuel. Règle simple : si le résultat doit changer selon les filtres et les tranches appliqués au rapport (une somme, une moyenne, un ratio), utilisez une mesure. Si vous avez besoin d’une valeur fixe par ligne pour trier, filtrer ou créer une relation, une colonne calculée est appropriée. Confondre les deux est la source la plus fréquente de tableaux de bord lents ou de résultats incohérents.',
      en: 'In DAX, a calculated column is evaluated row by row and stored in the model, while a measure is computed on the fly based on the visual\'s filter context. Simple rule: if the result should change based on the filters and slicers applied to the report (a sum, an average, a ratio), use a measure. If you need a fixed per-row value to sort, filter or build a relationship, a calculated column is appropriate. Mixing the two up is the most common cause of slow dashboards or inconsistent results.',
    },
    publishedAt: '2025-09-22',
    readTimeMinutes: 7,
    tags: ['power bi', 'dax', 'business intelligence'],
  },
  {
    slug: 'indicateurs-suivi-evaluation-cadre-logique',
    category: 'guide',
    title: { fr: 'Construire des indicateurs de suivi-évaluation utiles', en: 'Building Useful Monitoring & Evaluation Indicators' },
    summary: {
      fr: 'Les critères qui distinguent un bon indicateur MEAL d’un indicateur difficile à exploiter.',
      en: 'The criteria that separate a good MEAL indicator from one that is hard to use.',
    },
    content: {
      fr: 'Un bon indicateur de suivi-évaluation est précis, mesurable de façon réaliste sur le terrain, et directement relié à un objectif du cadre logique. Trop de cadres de suivi-évaluation accumulent des indicateurs impossibles à collecter de façon fiable dans le temps. Mieux vaut un nombre restreint d’indicateurs bien définis, avec une source de vérification claire et une fréquence de collecte réaliste, qu’une longue liste théorique.',
      en: 'A good monitoring and evaluation indicator is precise, realistically measurable in the field, and directly linked to a logframe objective. Too many M&E frameworks accumulate indicators that cannot be reliably collected over time. A small number of well-defined indicators, with a clear means of verification and a realistic collection frequency, is far more useful than a long theoretical list.',
    },
    publishedAt: '2025-08-30',
    readTimeMinutes: 6,
    tags: ['meal', 'suivi-évaluation', 'ong'],
  },
]

export function getResourceBySlug(slug: string): Resource | undefined {
  return resources.find((r) => r.slug === slug)
}
