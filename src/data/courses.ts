import type { Course } from './types'

/**
 * Course catalogue seeded from Eden Datawize's confirmed domains of expertise.
 * Commercial facts that have not been confirmed (price, exact dates, seats,
 * assigned trainer) are left `null` and rendered as "[To be completed]" in the UI —
 * curricula (objectives / modules / skills) are authored content, not invented facts.
 */
export const courses: Course[] = [
  {
    slug: 'excel-avance-analyse-donnees',
    category: 'analytics',
    level: 'beginner',
    duration: { fr: '3 jours (21 heures)', en: '3 days (21 hours)' },
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'Excel avancé pour l’analyse de données', en: 'Advanced Excel for Data Analysis' },
    summary: {
      fr: 'Maîtrisez les fonctions avancées d’Excel, les tableaux croisés dynamiques et les modèles d’analyse pour transformer vos données en informations exploitables.',
      en: 'Master advanced Excel functions, pivot tables and analysis models to turn your data into actionable insights.',
    },
    objectives: {
      fr: [
        'Utiliser les fonctions avancées (RECHERCHEX, INDEX/EQUIV, fonctions conditionnelles imbriquées)',
        'Construire des tableaux croisés dynamiques et des synthèses fiables',
        'Automatiser des rapports récurrents avec les macros de base',
        'Structurer des classeurs propres et maintenables',
      ],
      en: [
        'Use advanced functions (XLOOKUP, INDEX/MATCH, nested conditional functions)',
        'Build reliable pivot tables and data summaries',
        'Automate recurring reports with basic macros',
        'Structure clean, maintainable workbooks',
      ],
    },
    audience: {
      fr: 'Professionnels manipulant régulièrement des données dans Excel : suivi, reporting, gestion.',
      en: 'Professionals who regularly work with data in Excel: monitoring, reporting, management.',
    },
    prerequisites: {
      fr: 'Bonne connaissance des fonctions de base d’Excel.',
      en: 'Good working knowledge of basic Excel functions.',
    },
    skills: {
      fr: ['Fonctions avancées', 'Tableaux croisés dynamiques', 'Mise en forme conditionnelle', 'Bases des macros'],
      en: ['Advanced functions', 'Pivot tables', 'Conditional formatting', 'Macro basics'],
    },
    modules: [
      { title: { fr: 'Fonctions avancées', en: 'Advanced functions' }, description: { fr: 'RECHERCHEX, INDEX/EQUIV, fonctions imbriquées et gestion des erreurs.', en: 'XLOOKUP, INDEX/MATCH, nested functions and error handling.' } },
      { title: { fr: 'Tableaux croisés dynamiques', en: 'Pivot tables' }, description: { fr: 'Construire des synthèses dynamiques et des rapports interactifs.', en: 'Build dynamic summaries and interactive reports.' } },
      { title: { fr: 'Visualisation dans Excel', en: 'Visualization in Excel' }, description: { fr: 'Graphiques avancés et mise en forme conditionnelle.', en: 'Advanced charts and conditional formatting.' } },
      { title: { fr: 'Introduction aux macros', en: 'Introduction to macros' }, description: { fr: 'Automatiser des tâches répétitives simples.', en: 'Automate simple repetitive tasks.' } },
    ],
    tools: ['Microsoft Excel'],
  },
  {
    slug: 'sql-gestion-bases-donnees',
    category: 'programming',
    level: 'beginner',
    duration: { fr: '4 jours (28 heures)', en: '4 days (28 hours)' },
    formats: ['inPerson', 'virtual', 'elearning'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'SQL et gestion des bases de données', en: 'SQL and Database Management' },
    summary: {
      fr: 'Apprenez à interroger, structurer et gérer des bases de données relationnelles avec SQL, du niveau débutant jusqu’aux requêtes complexes.',
      en: 'Learn to query, structure and manage relational databases with SQL, from beginner level to complex queries.',
    },
    objectives: {
      fr: [
        'Comprendre la structure d’une base de données relationnelle',
        'Écrire des requêtes SQL (SELECT, JOIN, GROUP BY, sous-requêtes)',
        'Créer et modifier des tables et des relations',
        'Optimiser des requêtes pour de meilleures performances',
      ],
      en: [
        'Understand the structure of a relational database',
        'Write SQL queries (SELECT, JOIN, GROUP BY, subqueries)',
        'Create and modify tables and relationships',
        'Optimize queries for better performance',
      ],
    },
    audience: {
      fr: 'Analystes, gestionnaires de données et professionnels souhaitant exploiter des bases de données.',
      en: 'Analysts, data managers and professionals who want to work with databases.',
    },
    prerequisites: {
      fr: 'Aucun prérequis technique, une aisance avec l’outil informatique est recommandée.',
      en: 'No technical prerequisite; comfort with computers is recommended.',
    },
    skills: {
      fr: ['Requêtes SQL', 'Modélisation relationnelle', 'Jointures et agrégations', 'Optimisation de requêtes'],
      en: ['SQL queries', 'Relational modelling', 'Joins and aggregations', 'Query optimization'],
    },
    modules: [
      { title: { fr: 'Fondamentaux SQL', en: 'SQL fundamentals' }, description: { fr: 'SELECT, WHERE, tri et filtrage des données.', en: 'SELECT, WHERE, sorting and filtering data.' } },
      { title: { fr: 'Jointures et agrégations', en: 'Joins and aggregations' }, description: { fr: 'JOIN, GROUP BY, fonctions d’agrégation.', en: 'JOIN, GROUP BY, aggregate functions.' } },
      { title: { fr: 'Modélisation de données', en: 'Data modelling' }, description: { fr: 'Conception de schémas relationnels et clés étrangères.', en: 'Designing relational schemas and foreign keys.' } },
      { title: { fr: 'Requêtes avancées', en: 'Advanced queries' }, description: { fr: 'Sous-requêtes, vues et optimisation.', en: 'Subqueries, views and optimization.' } },
    ],
    tools: ['PostgreSQL', 'MySQL'],
  },
  {
    slug: 'powerbi-business-intelligence',
    category: 'bi',
    level: 'intermediate',
    duration: { fr: '4 jours (28 heures)', en: '4 days (28 hours)' },
    formats: ['inPerson', 'virtual', 'hybrid', 'corporate'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'Power BI et Business Intelligence', en: 'Power BI and Business Intelligence' },
    summary: {
      fr: 'Concevez des tableaux de bord professionnels avec Power BI : modélisation de données, DAX, visualisation et publication de rapports.',
      en: 'Design professional dashboards with Power BI: data modelling, DAX, visualization and report publishing.',
    },
    objectives: {
      fr: [
        'Connecter et transformer des données avec Power Query',
        'Construire un modèle de données relationnel dans Power BI',
        'Créer des mesures avec le langage DAX',
        'Concevoir des tableaux de bord clairs et publier des rapports',
      ],
      en: [
        'Connect and transform data with Power Query',
        'Build a relational data model in Power BI',
        'Create measures using the DAX language',
        'Design clear dashboards and publish reports',
      ],
    },
    audience: {
      fr: 'Analystes, contrôleurs de gestion et professionnels du reporting.',
      en: 'Analysts, controllers and reporting professionals.',
    },
    prerequisites: {
      fr: 'Bonne maîtrise d’Excel recommandée.',
      en: 'Good command of Excel recommended.',
    },
    skills: {
      fr: ['Power Query', 'Modélisation de données', 'DAX', 'Conception de tableaux de bord'],
      en: ['Power Query', 'Data modelling', 'DAX', 'Dashboard design'],
    },
    modules: [
      { title: { fr: 'Connexion et préparation des données', en: 'Data connection and preparation' }, description: { fr: 'Power Query : import, nettoyage et transformation.', en: 'Power Query: import, cleaning and transformation.' } },
      { title: { fr: 'Modélisation de données', en: 'Data modelling' }, description: { fr: 'Relations, schéma en étoile et bonnes pratiques.', en: 'Relationships, star schema and best practices.' } },
      { title: { fr: 'Langage DAX', en: 'DAX language' }, description: { fr: 'Mesures, colonnes calculées et contexte de filtre.', en: 'Measures, calculated columns and filter context.' } },
      { title: { fr: 'Conception de rapports', en: 'Report design' }, description: { fr: 'Visuels, mise en page et bonnes pratiques UX.', en: 'Visuals, layout and UX best practices.' } },
      { title: { fr: 'Publication et partage', en: 'Publishing and sharing' }, description: { fr: 'Power BI Service, actualisation et diffusion des rapports.', en: 'Power BI Service, refresh and report distribution.' } },
    ],
    tools: ['Power BI Desktop', 'Power BI Service'],
  },
  {
    slug: 'python-analyse-donnees',
    category: 'dataScience',
    level: 'intermediate',
    duration: { fr: '5 jours (35 heures)', en: '5 days (35 hours)' },
    formats: ['inPerson', 'virtual', 'elearning'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'Python pour l’analyse de données', en: 'Python for Data Analysis' },
    summary: {
      fr: 'Utilisez Python, Pandas et les librairies de visualisation pour explorer, nettoyer et analyser des jeux de données réels.',
      en: 'Use Python, Pandas and visualization libraries to explore, clean and analyze real datasets.',
    },
    objectives: {
      fr: [
        'Manipuler des données avec Pandas et NumPy',
        'Nettoyer et préparer des jeux de données',
        'Réaliser des analyses exploratoires',
        'Visualiser des résultats avec Matplotlib et Seaborn',
      ],
      en: [
        'Manipulate data with Pandas and NumPy',
        'Clean and prepare datasets',
        'Perform exploratory data analysis',
        'Visualize results with Matplotlib and Seaborn',
      ],
    },
    audience: {
      fr: 'Analystes et professionnels souhaitant automatiser et fiabiliser leurs analyses de données.',
      en: 'Analysts and professionals who want to automate and improve the reliability of their data analysis.',
    },
    prerequisites: {
      fr: 'Aucune expérience en programmation requise ; des bases en logique sont un atout.',
      en: 'No programming experience required; basic logic skills are an asset.',
    },
    skills: {
      fr: ['Python', 'Pandas', 'Nettoyage de données', 'Visualisation avec Matplotlib/Seaborn'],
      en: ['Python', 'Pandas', 'Data cleaning', 'Visualization with Matplotlib/Seaborn'],
    },
    modules: [
      { title: { fr: 'Fondamentaux Python', en: 'Python fundamentals' }, description: { fr: 'Syntaxe, structures de données et bonnes pratiques.', en: 'Syntax, data structures and best practices.' } },
      { title: { fr: 'Manipulation de données avec Pandas', en: 'Data manipulation with Pandas' }, description: { fr: 'DataFrames, filtrage, agrégation et fusion de données.', en: 'DataFrames, filtering, aggregation and merging data.' } },
      { title: { fr: 'Nettoyage et préparation', en: 'Cleaning and preparation' }, description: { fr: 'Valeurs manquantes, doublons et normalisation.', en: 'Missing values, duplicates and normalization.' } },
      { title: { fr: 'Visualisation de données', en: 'Data visualization' }, description: { fr: 'Matplotlib, Seaborn et bonnes pratiques graphiques.', en: 'Matplotlib, Seaborn and charting best practices.' } },
      { title: { fr: 'Projet pratique', en: 'Hands-on project' }, description: { fr: 'Analyse complète d’un jeu de données réel.', en: 'Complete analysis of a real-world dataset.' } },
    ],
    tools: ['Python', 'Pandas', 'Jupyter Notebook'],
  },
  {
    slug: 'statistique-appliquee',
    category: 'statistics',
    level: 'beginner',
    duration: { fr: '4 jours (28 heures)', en: '4 days (28 hours)' },
    formats: ['inPerson', 'virtual'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: false,
    certificateIncluded: true,
    title: { fr: 'Statistique appliquée', en: 'Applied Statistics' },
    summary: {
      fr: 'Acquérez les fondamentaux statistiques nécessaires pour analyser des données avec rigueur et interpréter des résultats de façon fiable.',
      en: 'Gain the statistical foundations needed to analyze data rigorously and interpret results reliably.',
    },
    objectives: {
      fr: [
        'Comprendre les statistiques descriptives et leurs usages',
        'Appliquer les principaux tests statistiques',
        'Interpréter des résultats et éviter les erreurs courantes',
        'Communiquer des résultats statistiques de façon claire',
      ],
      en: [
        'Understand descriptive statistics and their uses',
        'Apply the main statistical tests',
        'Interpret results and avoid common pitfalls',
        'Communicate statistical results clearly',
      ],
    },
    audience: {
      fr: 'Professionnels et étudiants souhaitant renforcer leurs bases en statistique appliquée.',
      en: 'Professionals and students who want to strengthen their applied statistics foundations.',
    },
    prerequisites: {
      fr: 'Aucun prérequis particulier.',
      en: 'No particular prerequisite.',
    },
    skills: {
      fr: ['Statistiques descriptives', 'Tests d’hypothèses', 'Corrélation et régression', 'Interprétation de résultats'],
      en: ['Descriptive statistics', 'Hypothesis testing', 'Correlation and regression', 'Result interpretation'],
    },
    modules: [
      { title: { fr: 'Statistiques descriptives', en: 'Descriptive statistics' }, description: { fr: 'Mesures de tendance centrale et de dispersion.', en: 'Measures of central tendency and dispersion.' } },
      { title: { fr: 'Probabilités et distributions', en: 'Probability and distributions' }, description: { fr: 'Notions de base et distributions courantes.', en: 'Basic concepts and common distributions.' } },
      { title: { fr: 'Tests d’hypothèses', en: 'Hypothesis testing' }, description: { fr: 'Tests paramétriques et non paramétriques.', en: 'Parametric and non-parametric tests.' } },
      { title: { fr: 'Corrélation et régression', en: 'Correlation and regression' }, description: { fr: 'Analyse des relations entre variables.', en: 'Analyzing relationships between variables.' } },
    ],
    tools: ['Excel', 'R'],
  },
  {
    slug: 'introduction-data-science',
    category: 'dataScience',
    level: 'advanced',
    duration: { fr: '6 jours (42 heures)', en: '6 days (42 hours)' },
    formats: ['inPerson', 'virtual', 'hybrid'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'comingSoon',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'Introduction à la Data Science', en: 'Introduction to Data Science' },
    summary: {
      fr: 'Découvrez le cycle complet d’un projet de Data Science : préparation des données, modélisation, évaluation et communication des résultats.',
      en: 'Discover the full Data Science project lifecycle: data preparation, modelling, evaluation and communicating results.',
    },
    objectives: {
      fr: [
        'Comprendre le cycle de vie d’un projet de Data Science',
        'Préparer des données pour la modélisation',
        'Construire et évaluer des modèles prédictifs simples',
        'Communiquer des résultats à des parties prenantes non techniques',
      ],
      en: [
        'Understand the lifecycle of a Data Science project',
        'Prepare data for modelling',
        'Build and evaluate simple predictive models',
        'Communicate results to non-technical stakeholders',
      ],
    },
    audience: {
      fr: 'Analystes et professionnels souhaitant évoluer vers la Data Science.',
      en: 'Analysts and professionals looking to move into Data Science.',
    },
    prerequisites: {
      fr: 'Bases en Python et en statistique recommandées.',
      en: 'Basic knowledge of Python and statistics recommended.',
    },
    skills: {
      fr: ['Cycle de projet Data Science', 'Préparation de données', 'Modélisation prédictive', 'Évaluation de modèles'],
      en: ['Data Science project lifecycle', 'Data preparation', 'Predictive modelling', 'Model evaluation'],
    },
    modules: [
      { title: { fr: 'Cycle de vie d’un projet data', en: 'Data project lifecycle' }, description: { fr: 'De la question métier au déploiement.', en: 'From business question to deployment.' } },
      { title: { fr: 'Préparation des données', en: 'Data preparation' }, description: { fr: 'Feature engineering et jeux d’entraînement/test.', en: 'Feature engineering and train/test sets.' } },
      { title: { fr: 'Modélisation prédictive', en: 'Predictive modelling' }, description: { fr: 'Régression, classification et arbres de décision.', en: 'Regression, classification and decision trees.' } },
      { title: { fr: 'Évaluation et communication', en: 'Evaluation and communication' }, description: { fr: 'Métriques de performance et restitution des résultats.', en: 'Performance metrics and presenting results.' } },
    ],
    tools: ['Python', 'scikit-learn', 'Jupyter Notebook'],
  },
  {
    slug: 'machine-learning-ia-appliquee',
    category: 'ai',
    level: 'advanced',
    duration: { fr: '5 jours (35 heures)', en: '5 days (35 hours)' },
    formats: ['virtual', 'hybrid'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'comingSoon',
    featured: false,
    certificateIncluded: true,
    title: { fr: 'Machine Learning et intelligence artificielle appliqués', en: 'Applied Machine Learning and Artificial Intelligence' },
    summary: {
      fr: 'Comprenez les fondements du Machine Learning et appliquez des algorithmes courants à des cas d’usage concrets.',
      en: 'Understand the fundamentals of Machine Learning and apply common algorithms to real-world use cases.',
    },
    objectives: {
      fr: [
        'Comprendre les grandes familles d’algorithmes de Machine Learning',
        'Entraîner et évaluer des modèles supervisés',
        'Identifier les cas d’usage pertinents de l’IA dans son secteur',
        'Comprendre les enjeux éthiques et les limites des modèles',
      ],
      en: [
        'Understand the main families of Machine Learning algorithms',
        'Train and evaluate supervised models',
        'Identify relevant AI use cases in your sector',
        'Understand the ethical considerations and limitations of models',
      ],
    },
    audience: {
      fr: 'Professionnels ayant une première expérience en analyse de données ou en Data Science.',
      en: 'Professionals with prior experience in data analysis or Data Science.',
    },
    prerequisites: {
      fr: 'Avoir suivi une formation en Python et en statistique, ou expérience équivalente.',
      en: 'Prior Python and statistics training, or equivalent experience.',
    },
    skills: {
      fr: ['Algorithmes de Machine Learning', 'Évaluation de modèles', 'Cas d’usage IA', 'Éthique de l’IA'],
      en: ['Machine Learning algorithms', 'Model evaluation', 'AI use cases', 'AI ethics'],
    },
    modules: [
      { title: { fr: 'Fondements du Machine Learning', en: 'Machine Learning fundamentals' }, description: { fr: 'Apprentissage supervisé, non supervisé et vocabulaire clé.', en: 'Supervised learning, unsupervised learning and key vocabulary.' } },
      { title: { fr: 'Algorithmes courants', en: 'Common algorithms' }, description: { fr: 'Régression, arbres, forêts aléatoires et k-means.', en: 'Regression, trees, random forests and k-means.' } },
      { title: { fr: 'Évaluation et amélioration des modèles', en: 'Model evaluation and improvement' }, description: { fr: 'Métriques, sur-apprentissage et validation croisée.', en: 'Metrics, overfitting and cross-validation.' } },
      { title: { fr: 'IA appliquée et éthique', en: 'Applied AI and ethics' }, description: { fr: 'Cas d’usage sectoriels et enjeux éthiques.', en: 'Sector use cases and ethical considerations.' } },
    ],
    tools: ['Python', 'scikit-learn'],
  },
  {
    slug: 'visualisation-donnees-tableaux-de-bord',
    category: 'visualization',
    level: 'intermediate',
    duration: { fr: '3 jours (21 heures)', en: '3 days (21 hours)' },
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: false,
    certificateIncluded: true,
    title: { fr: 'Visualisation de données et conception de tableaux de bord', en: 'Data Visualization and Dashboard Design' },
    summary: {
      fr: 'Apprenez à choisir les bons visuels et à concevoir des tableaux de bord clairs, utiles et adaptés à vos audiences.',
      en: 'Learn to choose the right visuals and design dashboards that are clear, useful and tailored to your audience.',
    },
    objectives: {
      fr: [
        'Choisir le graphique adapté à chaque type de donnée',
        'Appliquer les principes de hiérarchie visuelle et de lisibilité',
        'Concevoir un tableau de bord orienté décision',
        'Éviter les erreurs courantes de visualisation',
      ],
      en: [
        'Choose the right chart for each type of data',
        'Apply principles of visual hierarchy and readability',
        'Design a decision-oriented dashboard',
        'Avoid common visualization mistakes',
      ],
    },
    audience: {
      fr: 'Analystes, chargés de reporting et toute personne produisant des tableaux de bord.',
      en: 'Analysts, reporting officers and anyone producing dashboards.',
    },
    prerequisites: {
      fr: 'Aucun prérequis technique particulier.',
      en: 'No specific technical prerequisite.',
    },
    skills: {
      fr: ['Choix des visuels', 'Hiérarchie visuelle', 'Conception de tableaux de bord', 'Storytelling de données'],
      en: ['Chart selection', 'Visual hierarchy', 'Dashboard design', 'Data storytelling'],
    },
    modules: [
      { title: { fr: 'Principes de la visualisation', en: 'Visualization principles' }, description: { fr: 'Perception visuelle et choix des graphiques.', en: 'Visual perception and chart selection.' } },
      { title: { fr: 'Conception de tableaux de bord', en: 'Dashboard design' }, description: { fr: 'Structure, hiérarchie et parcours de lecture.', en: 'Structure, hierarchy and reading flow.' } },
      { title: { fr: 'Storytelling de données', en: 'Data storytelling' }, description: { fr: 'Construire un récit clair autour des chiffres.', en: 'Building a clear narrative around the numbers.' } },
    ],
    tools: ['Power BI', 'Excel'],
  },
  {
    slug: 'suivi-evaluation-meal',
    category: 'meal',
    level: 'allLevels',
    duration: { fr: '4 jours (28 heures)', en: '4 days (28 hours)' },
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    price: null,
    nextSessionDate: null,
    seatsAvailable: null,
    trainerSlug: null,
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    title: { fr: 'Suivi-évaluation et MEAL pour les organisations', en: 'Monitoring, Evaluation and MEAL for Organisations' },
    summary: {
      fr: 'Structurez un système de suivi-évaluation robuste et fiabilisez la qualité des données pour vos projets et programmes.',
      en: 'Build a robust monitoring and evaluation system and improve data quality for your projects and programmes.',
    },
    objectives: {
      fr: [
        'Concevoir un cadre de suivi-évaluation (indicateurs, cadre logique)',
        'Mettre en place des outils de collecte de données fiables',
        'Garantir la qualité des données collectées',
        'Automatiser le reporting pour les bailleurs et parties prenantes',
      ],
      en: [
        'Design a monitoring and evaluation framework (indicators, logframe)',
        'Set up reliable data collection tools',
        'Ensure the quality of collected data',
        'Automate reporting for donors and stakeholders',
      ],
    },
    audience: {
      fr: 'Équipes MEAL, chargés de suivi-évaluation, ONG et institutions.',
      en: 'MEAL teams, monitoring and evaluation officers, NGOs and institutions.',
    },
    prerequisites: {
      fr: 'Aucun prérequis technique particulier.',
      en: 'No specific technical prerequisite.',
    },
    skills: {
      fr: ['Cadre logique', 'Indicateurs de suivi-évaluation', 'Qualité des données', 'Reporting automatisé'],
      en: ['Logframe', 'Monitoring & evaluation indicators', 'Data quality', 'Automated reporting'],
    },
    modules: [
      { title: { fr: 'Fondamentaux du suivi-évaluation', en: 'Monitoring & evaluation fundamentals' }, description: { fr: 'Cadre logique, indicateurs et théorie du changement.', en: 'Logframe, indicators and theory of change.' } },
      { title: { fr: 'Collecte de données', en: 'Data collection' }, description: { fr: 'Outils de collecte et bonnes pratiques terrain.', en: 'Collection tools and field best practices.' } },
      { title: { fr: 'Qualité des données', en: 'Data quality' }, description: { fr: 'Contrôle qualité et fiabilisation des données MEAL.', en: 'Quality control and reliability of MEAL data.' } },
      { title: { fr: 'Reporting et redevabilité', en: 'Reporting and accountability' }, description: { fr: 'Automatisation des rapports pour bailleurs et parties prenantes.', en: 'Automating reports for donors and stakeholders.' } },
    ],
    tools: ['Excel', 'Power BI', 'KoboToolbox'],
  },
]

export function getFeaturedCourses(): Course[] {
  return courses.filter((c) => c.featured)
}

export function getCourseBySlug(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug)
}

export function getSimilarCourses(course: Course, limit = 3): Course[] {
  return courses.filter((c) => c.slug !== course.slug && c.category === course.category).slice(0, limit)
}
