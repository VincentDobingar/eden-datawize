import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/password.js'
import { env } from '../src/config/env.js'

/**
 * Seeds the dev/staging database with real, already-authored content — the same
 * course catalogue, country list and payment methods the public frontend ships
 * with in src/data/*.ts — plus the bootstrap super-admin account.
 *
 * Deliberately NOT seeded, mirroring src/data/{sessions,trainers}.ts: class
 * sessions, trainers, testimonials, partners. None of those have been confirmed
 * by Eden Datawize yet, so inventing them here would violate the same
 * no-fabricated-data rule the frontend follows.
 */
const prisma = new PrismaClient()

const LEVEL_MAP: Record<string, 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ALL_LEVELS'> = {
  beginner: 'BEGINNER',
  intermediate: 'INTERMEDIATE',
  advanced: 'ADVANCED',
  allLevels: 'ALL_LEVELS',
}

const FORMAT_MAP: Record<string, 'IN_PERSON' | 'VIRTUAL' | 'ELEARNING' | 'HYBRID' | 'CORPORATE' | 'COACHING'> = {
  inPerson: 'IN_PERSON',
  virtual: 'VIRTUAL',
  elearning: 'ELEARNING',
  hybrid: 'HYBRID',
  corporate: 'CORPORATE',
  coaching: 'COACHING',
}

const STATUS_MAP: Record<string, 'OPEN_ENROLLMENT' | 'COMING_SOON' | 'FULL' | 'WAITLIST' | 'ON_DEMAND'> = {
  openEnrollment: 'OPEN_ENROLLMENT',
  comingSoon: 'COMING_SOON',
  full: 'FULL',
  waitlist: 'WAITLIST',
  onDemand: 'ON_DEMAND',
}

const COUNTRIES = [
  { code: 'td', nameFr: 'Tchad', nameEn: 'Chad', dialCode: '+235', currency: 'XAF', timezone: 'Africa/Ndjamena', priority: true },
  { code: 'rw', nameFr: 'Rwanda', nameEn: 'Rwanda', dialCode: '+250', currency: 'RWF', timezone: 'Africa/Kigali', priority: true },
  { code: 'cm', nameFr: 'Cameroun', nameEn: 'Cameroon', dialCode: '+237', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'sn', nameFr: 'Sénégal', nameEn: 'Senegal', dialCode: '+221', currency: 'USD', timezone: undefined, priority: false },
  { code: 'ci', nameFr: "Côte d'Ivoire", nameEn: "Côte d'Ivoire", dialCode: '+225', currency: 'USD', timezone: undefined, priority: false },
  { code: 'cd', nameFr: 'République démocratique du Congo', nameEn: 'Democratic Republic of the Congo', dialCode: '+243', currency: 'USD', timezone: undefined, priority: false },
  { code: 'cg', nameFr: 'Congo-Brazzaville', nameEn: 'Congo-Brazzaville', dialCode: '+242', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'ke', nameFr: 'Kenya', nameEn: 'Kenya', dialCode: '+254', currency: 'USD', timezone: undefined, priority: false },
  { code: 'ng', nameFr: 'Nigeria', nameEn: 'Nigeria', dialCode: '+234', currency: 'USD', timezone: undefined, priority: false },
  { code: 'za', nameFr: 'Afrique du Sud', nameEn: 'South Africa', dialCode: '+27', currency: 'USD', timezone: undefined, priority: false },
  { code: 'bj', nameFr: 'Bénin', nameEn: 'Benin', dialCode: '+229', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'tg', nameFr: 'Togo', nameEn: 'Togo', dialCode: '+228', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'ml', nameFr: 'Mali', nameEn: 'Mali', dialCode: '+223', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'ne', nameFr: 'Niger', nameEn: 'Niger', dialCode: '+227', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'ga', nameFr: 'Gabon', nameEn: 'Gabon', dialCode: '+241', currency: 'XAF', timezone: undefined, priority: false },
  { code: 'ug', nameFr: 'Ouganda', nameEn: 'Uganda', dialCode: '+256', currency: 'USD', timezone: undefined, priority: false },
  { code: 'fr', nameFr: 'France', nameEn: 'France', dialCode: '+33', currency: 'EUR', timezone: undefined, priority: false },
  { code: 'be', nameFr: 'Belgique', nameEn: 'Belgium', dialCode: '+32', currency: 'EUR', timezone: undefined, priority: false },
  { code: 'ca', nameFr: 'Canada', nameEn: 'Canada', dialCode: '+1', currency: 'USD', timezone: undefined, priority: false },
]

const CURRENCIES = [
  { code: 'XAF', nameFr: 'Franc CFA (BEAC)', nameEn: 'CFA Franc (BEAC)' },
  { code: 'RWF', nameFr: 'Franc rwandais', nameEn: 'Rwandan Franc' },
  { code: 'USD', nameFr: 'Dollar américain', nameEn: 'US Dollar' },
  { code: 'EUR', nameFr: 'Euro', nameEn: 'Euro' },
]

const PAYMENT_METHODS = [
  { code: 'airtel-money-td', label: 'Airtel Money', countryCode: 'td', currency: 'XAF', status: 'PENDING_INTEGRATION' as const },
  { code: 'moov-money-td', label: 'Moov Money', countryCode: 'td', currency: 'XAF', status: 'PENDING_INTEGRATION' as const },
  { code: 'bank-transfer-td', label: 'Virement bancaire', countryCode: 'td', currency: 'XAF', status: 'ACTIVE' as const },
  { code: 'mtn-momo-rw', label: 'MTN MoMo', countryCode: 'rw', currency: 'RWF', status: 'PENDING_INTEGRATION' as const },
  { code: 'airtel-money-rw', label: 'Airtel Money', countryCode: 'rw', currency: 'RWF', status: 'PENDING_INTEGRATION' as const },
  { code: 'card-rw', label: 'Carte bancaire', countryCode: 'rw', currency: 'RWF', status: 'PENDING_INTEGRATION' as const },
  { code: 'bank-transfer-rw', label: 'Virement bancaire', countryCode: 'rw', currency: 'RWF', status: 'ACTIVE' as const },
  { code: 'mobile-money-other', label: 'Mobile Money', countryCode: null, currency: null, status: 'PENDING_INTEGRATION' as const },
  { code: 'card-other', label: 'Carte bancaire', countryCode: null, currency: null, status: 'PENDING_INTEGRATION' as const },
  { code: 'bank-transfer-other', label: 'Virement bancaire', countryCode: null, currency: null, status: 'ACTIVE' as const },
  { code: 'manual', label: 'Paiement manuel (organisé avec notre équipe)', countryCode: null, currency: null, status: 'ACTIVE' as const },
]

interface SeedModule {
  titleFr: string
  titleEn: string
  descriptionFr: string
  descriptionEn: string
}

interface SeedCourse {
  slug: string
  category: string
  level: string
  durationFr: string
  durationEn: string
  formats: string[]
  languages: string[]
  status: string
  featured: boolean
  certificateIncluded: boolean
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  objectivesFr: string[]
  objectivesEn: string[]
  audienceFr: string
  audienceEn: string
  prerequisitesFr: string
  prerequisitesEn: string
  skillsFr: string[]
  skillsEn: string[]
  tools: string[]
  modules: SeedModule[]
}

const COURSES: SeedCourse[] = [
  {
    slug: 'excel-avance-analyse-donnees',
    category: 'analytics',
    level: 'beginner',
    durationFr: '3 jours (21 heures)',
    durationEn: '3 days (21 hours)',
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    titleFr: 'Excel avancé pour l’analyse de données',
    titleEn: 'Advanced Excel for Data Analysis',
    summaryFr: 'Maîtrisez les fonctions avancées d’Excel, les tableaux croisés dynamiques et les modèles d’analyse pour transformer vos données en informations exploitables.',
    summaryEn: 'Master advanced Excel functions, pivot tables and analysis models to turn your data into actionable insights.',
    objectivesFr: [
      'Utiliser les fonctions avancées (RECHERCHEX, INDEX/EQUIV, fonctions conditionnelles imbriquées)',
      'Construire des tableaux croisés dynamiques et des synthèses fiables',
      'Automatiser des rapports récurrents avec les macros de base',
      'Structurer des classeurs propres et maintenables',
    ],
    objectivesEn: [
      'Use advanced functions (XLOOKUP, INDEX/MATCH, nested conditional functions)',
      'Build reliable pivot tables and data summaries',
      'Automate recurring reports with basic macros',
      'Structure clean, maintainable workbooks',
    ],
    audienceFr: 'Professionnels manipulant régulièrement des données dans Excel : suivi, reporting, gestion.',
    audienceEn: 'Professionals who regularly work with data in Excel: monitoring, reporting, management.',
    prerequisitesFr: 'Bonne connaissance des fonctions de base d’Excel.',
    prerequisitesEn: 'Good working knowledge of basic Excel functions.',
    skillsFr: ['Fonctions avancées', 'Tableaux croisés dynamiques', 'Mise en forme conditionnelle', 'Bases des macros'],
    skillsEn: ['Advanced functions', 'Pivot tables', 'Conditional formatting', 'Macro basics'],
    tools: ['Microsoft Excel'],
    modules: [
      { titleFr: 'Fonctions avancées', titleEn: 'Advanced functions', descriptionFr: 'RECHERCHEX, INDEX/EQUIV, fonctions imbriquées et gestion des erreurs.', descriptionEn: 'XLOOKUP, INDEX/MATCH, nested functions and error handling.' },
      { titleFr: 'Tableaux croisés dynamiques', titleEn: 'Pivot tables', descriptionFr: 'Construire des synthèses dynamiques et des rapports interactifs.', descriptionEn: 'Build dynamic summaries and interactive reports.' },
      { titleFr: 'Visualisation dans Excel', titleEn: 'Visualization in Excel', descriptionFr: 'Graphiques avancés et mise en forme conditionnelle.', descriptionEn: 'Advanced charts and conditional formatting.' },
      { titleFr: 'Introduction aux macros', titleEn: 'Introduction to macros', descriptionFr: 'Automatiser des tâches répétitives simples.', descriptionEn: 'Automate simple repetitive tasks.' },
    ],
  },
  {
    slug: 'sql-gestion-bases-donnees',
    category: 'programming',
    level: 'beginner',
    durationFr: '4 jours (28 heures)',
    durationEn: '4 days (28 hours)',
    formats: ['inPerson', 'virtual', 'elearning'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    titleFr: 'SQL et gestion des bases de données',
    titleEn: 'SQL and Database Management',
    summaryFr: 'Apprenez à interroger, structurer et gérer des bases de données relationnelles avec SQL, du niveau débutant jusqu’aux requêtes complexes.',
    summaryEn: 'Learn to query, structure and manage relational databases with SQL, from beginner level to complex queries.',
    objectivesFr: [
      'Comprendre la structure d’une base de données relationnelle',
      'Écrire des requêtes SQL (SELECT, JOIN, GROUP BY, sous-requêtes)',
      'Créer et modifier des tables et des relations',
      'Optimiser des requêtes pour de meilleures performances',
    ],
    objectivesEn: [
      'Understand the structure of a relational database',
      'Write SQL queries (SELECT, JOIN, GROUP BY, subqueries)',
      'Create and modify tables and relationships',
      'Optimize queries for better performance',
    ],
    audienceFr: 'Analystes, gestionnaires de données et professionnels souhaitant exploiter des bases de données.',
    audienceEn: 'Analysts, data managers and professionals who want to work with databases.',
    prerequisitesFr: 'Aucun prérequis technique, une aisance avec l’outil informatique est recommandée.',
    prerequisitesEn: 'No technical prerequisite; comfort with computers is recommended.',
    skillsFr: ['Requêtes SQL', 'Modélisation relationnelle', 'Jointures et agrégations', 'Optimisation de requêtes'],
    skillsEn: ['SQL queries', 'Relational modelling', 'Joins and aggregations', 'Query optimization'],
    tools: ['PostgreSQL', 'MySQL'],
    modules: [
      { titleFr: 'Fondamentaux SQL', titleEn: 'SQL fundamentals', descriptionFr: 'SELECT, WHERE, tri et filtrage des données.', descriptionEn: 'SELECT, WHERE, sorting and filtering data.' },
      { titleFr: 'Jointures et agrégations', titleEn: 'Joins and aggregations', descriptionFr: 'JOIN, GROUP BY, fonctions d’agrégation.', descriptionEn: 'JOIN, GROUP BY, aggregate functions.' },
      { titleFr: 'Modélisation de données', titleEn: 'Data modelling', descriptionFr: 'Conception de schémas relationnels et clés étrangères.', descriptionEn: 'Designing relational schemas and foreign keys.' },
      { titleFr: 'Requêtes avancées', titleEn: 'Advanced queries', descriptionFr: 'Sous-requêtes, vues et optimisation.', descriptionEn: 'Subqueries, views and optimization.' },
    ],
  },
  {
    slug: 'powerbi-business-intelligence',
    category: 'bi',
    level: 'intermediate',
    durationFr: '4 jours (28 heures)',
    durationEn: '4 days (28 hours)',
    formats: ['inPerson', 'virtual', 'hybrid', 'corporate'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    titleFr: 'Power BI et Business Intelligence',
    titleEn: 'Power BI and Business Intelligence',
    summaryFr: 'Concevez des tableaux de bord professionnels avec Power BI : modélisation de données, DAX, visualisation et publication de rapports.',
    summaryEn: 'Design professional dashboards with Power BI: data modelling, DAX, visualization and report publishing.',
    objectivesFr: [
      'Connecter et transformer des données avec Power Query',
      'Construire un modèle de données relationnel dans Power BI',
      'Créer des mesures avec le langage DAX',
      'Concevoir des tableaux de bord clairs et publier des rapports',
    ],
    objectivesEn: [
      'Connect and transform data with Power Query',
      'Build a relational data model in Power BI',
      'Create measures using the DAX language',
      'Design clear dashboards and publish reports',
    ],
    audienceFr: 'Analystes, contrôleurs de gestion et professionnels du reporting.',
    audienceEn: 'Analysts, controllers and reporting professionals.',
    prerequisitesFr: 'Bonne maîtrise d’Excel recommandée.',
    prerequisitesEn: 'Good command of Excel recommended.',
    skillsFr: ['Power Query', 'Modélisation de données', 'DAX', 'Conception de tableaux de bord'],
    skillsEn: ['Power Query', 'Data modelling', 'DAX', 'Dashboard design'],
    tools: ['Power BI Desktop', 'Power BI Service'],
    modules: [
      { titleFr: 'Connexion et préparation des données', titleEn: 'Data connection and preparation', descriptionFr: 'Power Query : import, nettoyage et transformation.', descriptionEn: 'Power Query: import, cleaning and transformation.' },
      { titleFr: 'Modélisation de données', titleEn: 'Data modelling', descriptionFr: 'Relations, schéma en étoile et bonnes pratiques.', descriptionEn: 'Relationships, star schema and best practices.' },
      { titleFr: 'Langage DAX', titleEn: 'DAX language', descriptionFr: 'Mesures, colonnes calculées et contexte de filtre.', descriptionEn: 'Measures, calculated columns and filter context.' },
      { titleFr: 'Conception de rapports', titleEn: 'Report design', descriptionFr: 'Visuels, mise en page et bonnes pratiques UX.', descriptionEn: 'Visuals, layout and UX best practices.' },
      { titleFr: 'Publication et partage', titleEn: 'Publishing and sharing', descriptionFr: 'Power BI Service, actualisation et diffusion des rapports.', descriptionEn: 'Power BI Service, refresh and report distribution.' },
    ],
  },
  {
    slug: 'python-analyse-donnees',
    category: 'dataScience',
    level: 'intermediate',
    durationFr: '5 jours (35 heures)',
    durationEn: '5 days (35 hours)',
    formats: ['inPerson', 'virtual', 'elearning'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    titleFr: 'Python pour l’analyse de données',
    titleEn: 'Python for Data Analysis',
    summaryFr: 'Utilisez Python, Pandas et les librairies de visualisation pour explorer, nettoyer et analyser des jeux de données réels.',
    summaryEn: 'Use Python, Pandas and visualization libraries to explore, clean and analyze real datasets.',
    objectivesFr: [
      'Manipuler des données avec Pandas et NumPy',
      'Nettoyer et préparer des jeux de données',
      'Réaliser des analyses exploratoires',
      'Visualiser des résultats avec Matplotlib et Seaborn',
    ],
    objectivesEn: [
      'Manipulate data with Pandas and NumPy',
      'Clean and prepare datasets',
      'Perform exploratory data analysis',
      'Visualize results with Matplotlib and Seaborn',
    ],
    audienceFr: 'Analystes et professionnels souhaitant automatiser et fiabiliser leurs analyses de données.',
    audienceEn: 'Analysts and professionals who want to automate and improve the reliability of their data analysis.',
    prerequisitesFr: 'Aucune expérience en programmation requise ; des bases en logique sont un atout.',
    prerequisitesEn: 'No programming experience required; basic logic skills are an asset.',
    skillsFr: ['Python', 'Pandas', 'Nettoyage de données', 'Visualisation avec Matplotlib/Seaborn'],
    skillsEn: ['Python', 'Pandas', 'Data cleaning', 'Visualization with Matplotlib/Seaborn'],
    tools: ['Python', 'Pandas', 'Jupyter Notebook'],
    modules: [
      { titleFr: 'Fondamentaux Python', titleEn: 'Python fundamentals', descriptionFr: 'Syntaxe, structures de données et bonnes pratiques.', descriptionEn: 'Syntax, data structures and best practices.' },
      { titleFr: 'Manipulation de données avec Pandas', titleEn: 'Data manipulation with Pandas', descriptionFr: 'DataFrames, filtrage, agrégation et fusion de données.', descriptionEn: 'DataFrames, filtering, aggregation and merging data.' },
      { titleFr: 'Nettoyage et préparation', titleEn: 'Cleaning and preparation', descriptionFr: 'Valeurs manquantes, doublons et normalisation.', descriptionEn: 'Missing values, duplicates and normalization.' },
      { titleFr: 'Visualisation de données', titleEn: 'Data visualization', descriptionFr: 'Matplotlib, Seaborn et bonnes pratiques graphiques.', descriptionEn: 'Matplotlib, Seaborn and charting best practices.' },
      { titleFr: 'Projet pratique', titleEn: 'Hands-on project', descriptionFr: 'Analyse complète d’un jeu de données réel.', descriptionEn: 'Complete analysis of a real-world dataset.' },
    ],
  },
  {
    slug: 'statistique-appliquee',
    category: 'statistics',
    level: 'beginner',
    durationFr: '4 jours (28 heures)',
    durationEn: '4 days (28 hours)',
    formats: ['inPerson', 'virtual'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: false,
    certificateIncluded: true,
    titleFr: 'Statistique appliquée',
    titleEn: 'Applied Statistics',
    summaryFr: 'Acquérez les fondamentaux statistiques nécessaires pour analyser des données avec rigueur et interpréter des résultats de façon fiable.',
    summaryEn: 'Gain the statistical foundations needed to analyze data rigorously and interpret results reliably.',
    objectivesFr: [
      'Comprendre les statistiques descriptives et leurs usages',
      'Appliquer les principaux tests statistiques',
      'Interpréter des résultats et éviter les erreurs courantes',
      'Communiquer des résultats statistiques de façon claire',
    ],
    objectivesEn: [
      'Understand descriptive statistics and their uses',
      'Apply the main statistical tests',
      'Interpret results and avoid common pitfalls',
      'Communicate statistical results clearly',
    ],
    audienceFr: 'Professionnels et étudiants souhaitant renforcer leurs bases en statistique appliquée.',
    audienceEn: 'Professionals and students who want to strengthen their applied statistics foundations.',
    prerequisitesFr: 'Aucun prérequis particulier.',
    prerequisitesEn: 'No particular prerequisite.',
    skillsFr: ['Statistiques descriptives', 'Tests d’hypothèses', 'Corrélation et régression', 'Interprétation de résultats'],
    skillsEn: ['Descriptive statistics', 'Hypothesis testing', 'Correlation and regression', 'Result interpretation'],
    tools: ['Excel', 'R'],
    modules: [
      { titleFr: 'Statistiques descriptives', titleEn: 'Descriptive statistics', descriptionFr: 'Mesures de tendance centrale et de dispersion.', descriptionEn: 'Measures of central tendency and dispersion.' },
      { titleFr: 'Probabilités et distributions', titleEn: 'Probability and distributions', descriptionFr: 'Notions de base et distributions courantes.', descriptionEn: 'Basic concepts and common distributions.' },
      { titleFr: 'Tests d’hypothèses', titleEn: 'Hypothesis testing', descriptionFr: 'Tests paramétriques et non paramétriques.', descriptionEn: 'Parametric and non-parametric tests.' },
      { titleFr: 'Corrélation et régression', titleEn: 'Correlation and regression', descriptionFr: 'Analyse des relations entre variables.', descriptionEn: 'Analyzing relationships between variables.' },
    ],
  },
  {
    slug: 'introduction-data-science',
    category: 'dataScience',
    level: 'advanced',
    durationFr: '6 jours (42 heures)',
    durationEn: '6 days (42 hours)',
    formats: ['inPerson', 'virtual', 'hybrid'],
    languages: ['fr', 'en'],
    status: 'comingSoon',
    featured: true,
    certificateIncluded: true,
    titleFr: 'Introduction à la Data Science',
    titleEn: 'Introduction to Data Science',
    summaryFr: 'Découvrez le cycle complet d’un projet de Data Science : préparation des données, modélisation, évaluation et communication des résultats.',
    summaryEn: 'Discover the full Data Science project lifecycle: data preparation, modelling, evaluation and communicating results.',
    objectivesFr: [
      'Comprendre le cycle de vie d’un projet de Data Science',
      'Préparer des données pour la modélisation',
      'Construire et évaluer des modèles prédictifs simples',
      'Communiquer des résultats à des parties prenantes non techniques',
    ],
    objectivesEn: [
      'Understand the lifecycle of a Data Science project',
      'Prepare data for modelling',
      'Build and evaluate simple predictive models',
      'Communicate results to non-technical stakeholders',
    ],
    audienceFr: 'Analystes et professionnels souhaitant évoluer vers la Data Science.',
    audienceEn: 'Analysts and professionals looking to move into Data Science.',
    prerequisitesFr: 'Bases en Python et en statistique recommandées.',
    prerequisitesEn: 'Basic knowledge of Python and statistics recommended.',
    skillsFr: ['Cycle de projet Data Science', 'Préparation de données', 'Modélisation prédictive', 'Évaluation de modèles'],
    skillsEn: ['Data Science project lifecycle', 'Data preparation', 'Predictive modelling', 'Model evaluation'],
    tools: ['Python', 'scikit-learn', 'Jupyter Notebook'],
    modules: [
      { titleFr: 'Cycle de vie d’un projet data', titleEn: 'Data project lifecycle', descriptionFr: 'De la question métier au déploiement.', descriptionEn: 'From business question to deployment.' },
      { titleFr: 'Préparation des données', titleEn: 'Data preparation', descriptionFr: 'Feature engineering et jeux d’entraînement/test.', descriptionEn: 'Feature engineering and train/test sets.' },
      { titleFr: 'Modélisation prédictive', titleEn: 'Predictive modelling', descriptionFr: 'Régression, classification et arbres de décision.', descriptionEn: 'Regression, classification and decision trees.' },
      { titleFr: 'Évaluation et communication', titleEn: 'Evaluation and communication', descriptionFr: 'Métriques de performance et restitution des résultats.', descriptionEn: 'Performance metrics and presenting results.' },
    ],
  },
  {
    slug: 'machine-learning-ia-appliquee',
    category: 'ai',
    level: 'advanced',
    durationFr: '5 jours (35 heures)',
    durationEn: '5 days (35 hours)',
    formats: ['virtual', 'hybrid'],
    languages: ['fr', 'en'],
    status: 'comingSoon',
    featured: false,
    certificateIncluded: true,
    titleFr: 'Machine Learning et intelligence artificielle appliqués',
    titleEn: 'Applied Machine Learning and Artificial Intelligence',
    summaryFr: 'Comprenez les fondements du Machine Learning et appliquez des algorithmes courants à des cas d’usage concrets.',
    summaryEn: 'Understand the fundamentals of Machine Learning and apply common algorithms to real-world use cases.',
    objectivesFr: [
      'Comprendre les grandes familles d’algorithmes de Machine Learning',
      'Entraîner et évaluer des modèles supervisés',
      'Identifier les cas d’usage pertinents de l’IA dans son secteur',
      'Comprendre les enjeux éthiques et les limites des modèles',
    ],
    objectivesEn: [
      'Understand the main families of Machine Learning algorithms',
      'Train and evaluate supervised models',
      'Identify relevant AI use cases in your sector',
      'Understand the ethical considerations and limitations of models',
    ],
    audienceFr: 'Professionnels ayant une première expérience en analyse de données ou en Data Science.',
    audienceEn: 'Professionals with prior experience in data analysis or Data Science.',
    prerequisitesFr: 'Avoir suivi une formation en Python et en statistique, ou expérience équivalente.',
    prerequisitesEn: 'Prior Python and statistics training, or equivalent experience.',
    skillsFr: ['Algorithmes de Machine Learning', 'Évaluation de modèles', 'Cas d’usage IA', 'Éthique de l’IA'],
    skillsEn: ['Machine Learning algorithms', 'Model evaluation', 'AI use cases', 'AI ethics'],
    tools: ['Python', 'scikit-learn'],
    modules: [
      { titleFr: 'Fondements du Machine Learning', titleEn: 'Machine Learning fundamentals', descriptionFr: 'Apprentissage supervisé, non supervisé et vocabulaire clé.', descriptionEn: 'Supervised learning, unsupervised learning and key vocabulary.' },
      { titleFr: 'Algorithmes courants', titleEn: 'Common algorithms', descriptionFr: 'Régression, arbres, forêts aléatoires et k-means.', descriptionEn: 'Regression, trees, random forests and k-means.' },
      { titleFr: 'Évaluation et amélioration des modèles', titleEn: 'Model evaluation and improvement', descriptionFr: 'Métriques, sur-apprentissage et validation croisée.', descriptionEn: 'Metrics, overfitting and cross-validation.' },
      { titleFr: 'IA appliquée et éthique', titleEn: 'Applied AI and ethics', descriptionFr: 'Cas d’usage sectoriels et enjeux éthiques.', descriptionEn: 'Sector use cases and ethical considerations.' },
    ],
  },
  {
    slug: 'visualisation-donnees-tableaux-de-bord',
    category: 'visualization',
    level: 'intermediate',
    durationFr: '3 jours (21 heures)',
    durationEn: '3 days (21 hours)',
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: false,
    certificateIncluded: true,
    titleFr: 'Visualisation de données et conception de tableaux de bord',
    titleEn: 'Data Visualization and Dashboard Design',
    summaryFr: 'Apprenez à choisir les bons visuels et à concevoir des tableaux de bord clairs, utiles et adaptés à vos audiences.',
    summaryEn: 'Learn to choose the right visuals and design dashboards that are clear, useful and tailored to your audience.',
    objectivesFr: [
      'Choisir le graphique adapté à chaque type de donnée',
      'Appliquer les principes de hiérarchie visuelle et de lisibilité',
      'Concevoir un tableau de bord orienté décision',
      'Éviter les erreurs courantes de visualisation',
    ],
    objectivesEn: [
      'Choose the right chart for each type of data',
      'Apply principles of visual hierarchy and readability',
      'Design a decision-oriented dashboard',
      'Avoid common visualization mistakes',
    ],
    audienceFr: 'Analystes, chargés de reporting et toute personne produisant des tableaux de bord.',
    audienceEn: 'Analysts, reporting officers and anyone producing dashboards.',
    prerequisitesFr: 'Aucun prérequis technique particulier.',
    prerequisitesEn: 'No specific technical prerequisite.',
    skillsFr: ['Choix des visuels', 'Hiérarchie visuelle', 'Conception de tableaux de bord', 'Storytelling de données'],
    skillsEn: ['Chart selection', 'Visual hierarchy', 'Dashboard design', 'Data storytelling'],
    tools: ['Power BI', 'Excel'],
    modules: [
      { titleFr: 'Principes de la visualisation', titleEn: 'Visualization principles', descriptionFr: 'Perception visuelle et choix des graphiques.', descriptionEn: 'Visual perception and chart selection.' },
      { titleFr: 'Conception de tableaux de bord', titleEn: 'Dashboard design', descriptionFr: 'Structure, hiérarchie et parcours de lecture.', descriptionEn: 'Structure, hierarchy and reading flow.' },
      { titleFr: 'Storytelling de données', titleEn: 'Data storytelling', descriptionFr: 'Construire un récit clair autour des chiffres.', descriptionEn: 'Building a clear narrative around the numbers.' },
    ],
  },
  {
    slug: 'suivi-evaluation-meal',
    category: 'meal',
    level: 'allLevels',
    durationFr: '4 jours (28 heures)',
    durationEn: '4 days (28 hours)',
    formats: ['inPerson', 'virtual', 'corporate'],
    languages: ['fr', 'en'],
    status: 'openEnrollment',
    featured: true,
    certificateIncluded: true,
    titleFr: 'Suivi-évaluation et MEAL pour les organisations',
    titleEn: 'Monitoring, Evaluation and MEAL for Organisations',
    summaryFr: 'Structurez un système de suivi-évaluation robuste et fiabilisez la qualité des données pour vos projets et programmes.',
    summaryEn: 'Build a robust monitoring and evaluation system and improve data quality for your projects and programmes.',
    objectivesFr: [
      'Concevoir un cadre de suivi-évaluation (indicateurs, cadre logique)',
      'Mettre en place des outils de collecte de données fiables',
      'Garantir la qualité des données collectées',
      'Automatiser le reporting pour les bailleurs et parties prenantes',
    ],
    objectivesEn: [
      'Design a monitoring and evaluation framework (indicators, logframe)',
      'Set up reliable data collection tools',
      'Ensure the quality of collected data',
      'Automate reporting for donors and stakeholders',
    ],
    audienceFr: 'Équipes MEAL, chargés de suivi-évaluation, ONG et institutions.',
    audienceEn: 'MEAL teams, monitoring and evaluation officers, NGOs and institutions.',
    prerequisitesFr: 'Aucun prérequis technique particulier.',
    prerequisitesEn: 'No specific technical prerequisite.',
    skillsFr: ['Cadre logique', 'Indicateurs de suivi-évaluation', 'Qualité des données', 'Reporting automatisé'],
    skillsEn: ['Logframe', 'Monitoring & evaluation indicators', 'Data quality', 'Automated reporting'],
    tools: ['Excel', 'Power BI', 'KoboToolbox'],
    modules: [
      { titleFr: 'Fondamentaux du suivi-évaluation', titleEn: 'Monitoring & evaluation fundamentals', descriptionFr: 'Cadre logique, indicateurs et théorie du changement.', descriptionEn: 'Logframe, indicators and theory of change.' },
      { titleFr: 'Collecte de données', titleEn: 'Data collection', descriptionFr: 'Outils de collecte et bonnes pratiques terrain.', descriptionEn: 'Collection tools and field best practices.' },
      { titleFr: 'Qualité des données', titleEn: 'Data quality', descriptionFr: 'Contrôle qualité et fiabilisation des données MEAL.', descriptionEn: 'Quality control and reliability of MEAL data.' },
      { titleFr: 'Reporting et redevabilité', titleEn: 'Reporting and accountability', descriptionFr: 'Automatisation des rapports pour bailleurs et parties prenantes.', descriptionEn: 'Automating reports for donors and stakeholders.' },
    ],
  },
]

const RESOURCES = [
  {
    slug: 'choisir-bon-graphique-tableau-de-bord',
    category: 'guide',
    titleFr: 'Comment choisir le bon graphique pour votre tableau de bord',
    titleEn: 'How to Choose the Right Chart for Your Dashboard',
    summaryFr: 'Un guide pratique pour associer chaque type de donnée au visuel le plus lisible et le plus utile.',
    summaryEn: 'A practical guide to matching each type of data with the clearest, most useful visual.',
    contentFr: 'Le bon graphique dépend avant tout de la question à laquelle vous répondez. Pour comparer des catégories, un graphique à barres reste le plus lisible. Pour montrer une évolution dans le temps, la courbe s’impose. Pour une répartition, mieux vaut souvent un graphique en barres empilées qu’un camembert, plus difficile à lire au-delà de trois ou quatre catégories. Évitez la surcharge : chaque visuel doit répondre à une seule question clairement posée, avec un titre qui énonce le message plutôt que le simple nom des données.',
    contentEn: 'The right chart depends first on the question you are answering. To compare categories, a bar chart remains the most readable option. To show change over time, a line chart is the natural choice. For a breakdown, stacked bars are often clearer than a pie chart, which becomes hard to read beyond three or four categories. Avoid clutter: every visual should answer one clearly stated question, with a title that states the takeaway rather than just the data label.',
    publishedAt: '2025-11-04',
    readTimeMinutes: 6,
    tags: ['visualisation', 'powerbi', 'excel'],
  },
  {
    slug: 'nettoyage-donnees-erreurs-frequentes',
    category: 'article',
    titleFr: 'Nettoyage de données : les erreurs les plus fréquentes',
    titleEn: 'Data Cleaning: The Most Common Mistakes',
    summaryFr: 'Les pièges classiques qui faussent une analyse dès l’étape de préparation des données.',
    summaryEn: 'Classic pitfalls that skew an analysis right from the data preparation stage.',
    contentFr: 'Une analyse n’est jamais meilleure que les données qui l’alimentent. Parmi les erreurs les plus courantes : ignorer les valeurs manquantes au lieu de décider explicitement comment les traiter, confondre valeur nulle et valeur zéro, ou encore fusionner des jeux de données sans vérifier la cohérence des clés. Le nettoyage de données n’est pas une étape annexe : documentez chaque transformation appliquée, afin que votre analyse reste reproductible et vérifiable.',
    contentEn: 'An analysis is never better than the data feeding it. Among the most common mistakes: ignoring missing values instead of explicitly deciding how to handle them, confusing null with zero, or merging datasets without checking key consistency. Data cleaning is not a side step — document every transformation you apply, so your analysis stays reproducible and verifiable.',
    publishedAt: '2025-10-18',
    readTimeMinutes: 5,
    tags: ['qualité des données', 'python', 'excel'],
  },
  {
    slug: 'dax-mesures-vs-colonnes-calculees',
    category: 'tutorial',
    titleFr: 'DAX : quand utiliser une mesure plutôt qu’une colonne calculée',
    titleEn: 'DAX: When to Use a Measure Instead of a Calculated Column',
    summaryFr: 'Un repère simple pour éviter l’erreur la plus fréquente des débutants sur Power BI.',
    summaryEn: 'A simple rule of thumb to avoid the most common beginner mistake in Power BI.',
    contentFr: 'En DAX, une colonne calculée est évaluée ligne par ligne et stockée dans le modèle, tandis qu’une mesure est calculée à la volée selon le contexte de filtre du visuel. Règle simple : si le résultat doit changer selon les filtres et les tranches appliqués au rapport (une somme, une moyenne, un ratio), utilisez une mesure. Si vous avez besoin d’une valeur fixe par ligne pour trier, filtrer ou créer une relation, une colonne calculée est appropriée. Confondre les deux est la source la plus fréquente de tableaux de bord lents ou de résultats incohérents.',
    contentEn: 'In DAX, a calculated column is evaluated row by row and stored in the model, while a measure is computed on the fly based on the visual\'s filter context. Simple rule: if the result should change based on the filters and slicers applied to the report (a sum, an average, a ratio), use a measure. If you need a fixed per-row value to sort, filter or build a relationship, a calculated column is appropriate. Mixing the two up is the most common cause of slow dashboards or inconsistent results.',
    publishedAt: '2025-09-22',
    readTimeMinutes: 7,
    tags: ['power bi', 'dax', 'business intelligence'],
  },
  {
    slug: 'indicateurs-suivi-evaluation-cadre-logique',
    category: 'guide',
    titleFr: 'Construire des indicateurs de suivi-évaluation utiles',
    titleEn: 'Building Useful Monitoring & Evaluation Indicators',
    summaryFr: 'Les critères qui distinguent un bon indicateur MEAL d’un indicateur difficile à exploiter.',
    summaryEn: 'The criteria that separate a good MEAL indicator from one that is hard to use.',
    contentFr: 'Un bon indicateur de suivi-évaluation est précis, mesurable de façon réaliste sur le terrain, et directement relié à un objectif du cadre logique. Trop de cadres de suivi-évaluation accumulent des indicateurs impossibles à collecter de façon fiable dans le temps. Mieux vaut un nombre restreint d’indicateurs bien définis, avec une source de vérification claire et une fréquence de collecte réaliste, qu’une longue liste théorique.',
    contentEn: 'A good monitoring and evaluation indicator is precise, realistically measurable in the field, and directly linked to a logframe objective. Too many M&E frameworks accumulate indicators that cannot be reliably collected over time. A small number of well-defined indicators, with a clear means of verification and a realistic collection frequency, is far more useful than a long theoretical list.',
    publishedAt: '2025-08-30',
    readTimeMinutes: 6,
    tags: ['meal', 'suivi-évaluation', 'ong'],
  },
]

const BLOG_POSTS = [
  {
    slug: 'competences-data-recherchees-2026',
    titleFr: 'Quelles compétences data seront les plus recherchées en 2026 ?',
    titleEn: 'Which Data Skills Will Be Most in Demand in 2026?',
    summaryFr: 'Tour d’horizon des compétences techniques et analytiques que recherchent aujourd’hui les employeurs et organisations.',
    summaryEn: 'An overview of the technical and analytical skills employers and organisations are looking for today.',
    contentFr: 'Au-delà des outils, ce sont les compétences transversales qui font la différence : savoir poser la bonne question avant d’ouvrir un tableur, structurer un raisonnement analytique, et communiquer un résultat à un public non technique. Sur le plan technique, la maîtrise combinée d’un outil de visualisation (comme Power BI), d’un langage de requête (SQL) et d’un langage de programmation orienté données (Python ou R) reste la combinaison la plus recherchée, quel que soit le secteur.',
    contentEn: 'Beyond the tools, it is cross-cutting skills that make the difference: knowing how to ask the right question before opening a spreadsheet, structuring analytical reasoning, and communicating a result to a non-technical audience. On the technical side, the combined mastery of a visualization tool (such as Power BI), a query language (SQL) and a data-oriented programming language (Python or R) remains the most sought-after combination, across sectors.',
    publishedAt: '2025-12-02',
    readTimeMinutes: 5,
    author: 'Équipe Eden Datawize',
    tags: ['carrière', 'compétences'],
  },
  {
    slug: 'donnees-fiables-decisions-organisations',
    titleFr: 'Des données fiables pour des décisions plus sûres',
    titleEn: 'Reliable Data for Safer Decisions',
    summaryFr: 'Pourquoi la qualité des données est un enjeu stratégique avant même d’être un enjeu technique.',
    summaryEn: 'Why data quality is a strategic issue before it is even a technical one.',
    contentFr: 'Une organisation peut disposer des meilleurs outils d’analyse sans jamais en tirer une décision fiable, si les données à la source sont incomplètes ou incohérentes. La qualité des données commence par la définition claire de ce qui est collecté, par qui, et selon quelle fréquence — bien avant l’étape de visualisation. Investir dans la gouvernance des données en amont évite des heures de correction en aval.',
    contentEn: 'An organisation can have the best analytics tools and still never derive a reliable decision from them, if the underlying data is incomplete or inconsistent. Data quality starts with clearly defining what is collected, by whom, and how often — long before the visualization stage. Investing in data governance upstream saves hours of correction downstream.',
    publishedAt: '2025-11-15',
    readTimeMinutes: 4,
    author: 'Équipe Eden Datawize',
    tags: ['qualité des données', 'gouvernance'],
  },
  {
    slug: 'passer-excel-power-bi',
    titleFr: 'Passer d’Excel à Power BI : par où commencer ?',
    titleEn: 'Moving from Excel to Power BI: Where to Start?',
    summaryFr: 'Les étapes concrètes pour faire évoluer son reporting Excel vers des tableaux de bord Power BI.',
    summaryEn: 'The concrete steps to evolve your Excel reporting into Power BI dashboards.',
    contentFr: 'La transition d’Excel vers Power BI ne consiste pas à recréer son classeur existant sous une autre forme. Elle commence par une question : quelles décisions ce rapport doit-il permettre de prendre, et à quelle fréquence ? Une fois cette question posée, la modélisation des données (plutôt qu’un simple copier-coller de feuilles Excel) devient la base d’un tableau de bord réellement exploitable, actualisable automatiquement et partageable en toute sécurité.',
    contentEn: 'Moving from Excel to Power BI is not about recreating your existing workbook in a different form. It starts with a question: what decisions should this report enable, and how often? Once that question is answered, proper data modelling — rather than simply copying Excel sheets across — becomes the foundation of a dashboard that is genuinely usable, automatically refreshable, and securely shareable.',
    publishedAt: '2025-10-05',
    readTimeMinutes: 6,
    author: 'Équipe Eden Datawize',
    tags: ['power bi', 'excel', 'business intelligence'],
  },
]

async function seedAdmin() {
  const passwordHash = await hashPassword(env.SEED_ADMIN_PASSWORD)
  await prisma.user.upsert({
    where: { email: env.SEED_ADMIN_EMAIL },
    update: {},
    create: {
      email: env.SEED_ADMIN_EMAIL,
      passwordHash,
      firstName: 'Admin',
      lastName: 'Eden Datawize',
      role: 'SUPER_ADMIN',
      preferredLanguage: 'fr',
    },
  })
  console.log(`Super admin ready: ${env.SEED_ADMIN_EMAIL}`)
}

async function seedCountriesAndCurrencies() {
  for (const currency of CURRENCIES) {
    await prisma.currency.upsert({ where: { code: currency.code }, update: currency, create: currency })
  }
  for (const country of COUNTRIES) {
    await prisma.country.upsert({ where: { code: country.code }, update: country, create: country })
  }
  console.log(`Seeded ${CURRENCIES.length} currencies and ${COUNTRIES.length} countries.`)
}

async function seedPaymentMethods() {
  for (const method of PAYMENT_METHODS) {
    await prisma.paymentMethodConfig.upsert({ where: { code: method.code }, update: method, create: method })
  }
  console.log(`Seeded ${PAYMENT_METHODS.length} payment methods.`)
}

async function seedCourses() {
  for (const c of COURSES) {
    const course = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        category: c.category,
        level: LEVEL_MAP[c.level],
        durationFr: c.durationFr,
        durationEn: c.durationEn,
        formats: c.formats.map((f) => FORMAT_MAP[f]),
        languages: c.languages,
        status: STATUS_MAP[c.status],
        featured: c.featured,
        certificateIncluded: c.certificateIncluded,
        titleFr: c.titleFr,
        titleEn: c.titleEn,
        summaryFr: c.summaryFr,
        summaryEn: c.summaryEn,
        objectivesFr: c.objectivesFr,
        objectivesEn: c.objectivesEn,
        audienceFr: c.audienceFr,
        audienceEn: c.audienceEn,
        prerequisitesFr: c.prerequisitesFr,
        prerequisitesEn: c.prerequisitesEn,
        skillsFr: c.skillsFr,
        skillsEn: c.skillsEn,
        tools: c.tools,
      },
      create: {
        slug: c.slug,
        category: c.category,
        level: LEVEL_MAP[c.level],
        durationFr: c.durationFr,
        durationEn: c.durationEn,
        formats: c.formats.map((f) => FORMAT_MAP[f]),
        languages: c.languages,
        status: STATUS_MAP[c.status],
        featured: c.featured,
        certificateIncluded: c.certificateIncluded,
        titleFr: c.titleFr,
        titleEn: c.titleEn,
        summaryFr: c.summaryFr,
        summaryEn: c.summaryEn,
        objectivesFr: c.objectivesFr,
        objectivesEn: c.objectivesEn,
        audienceFr: c.audienceFr,
        audienceEn: c.audienceEn,
        prerequisitesFr: c.prerequisitesFr,
        prerequisitesEn: c.prerequisitesEn,
        skillsFr: c.skillsFr,
        skillsEn: c.skillsEn,
        tools: c.tools,
      },
    })

    // Re-derived from the course's own curriculum every run, so re-seeding never duplicates modules.
    await prisma.courseModule.deleteMany({ where: { courseId: course.id } })
    await prisma.courseModule.createMany({
      data: c.modules.map((m, i) => ({
        courseId: course.id,
        order: i + 1,
        titleFr: m.titleFr,
        titleEn: m.titleEn,
        descriptionFr: m.descriptionFr,
        descriptionEn: m.descriptionEn,
      })),
    })
  }
  console.log(`Seeded ${COURSES.length} courses with their modules.`)
}

async function seedContent() {
  for (const r of RESOURCES) {
    await prisma.resource.upsert({
      where: { slug: r.slug },
      update: { ...r, publishedAt: new Date(r.publishedAt), status: 'PUBLISHED' },
      create: { ...r, publishedAt: new Date(r.publishedAt), status: 'PUBLISHED' },
    })
  }
  for (const p of BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: p.slug },
      update: { ...p, publishedAt: new Date(p.publishedAt), status: 'PUBLISHED' },
      create: { ...p, publishedAt: new Date(p.publishedAt), status: 'PUBLISHED' },
    })
  }
  console.log(`Seeded ${RESOURCES.length} resources and ${BLOG_POSTS.length} blog posts.`)
}

async function main() {
  await seedAdmin()
  await seedCountriesAndCurrencies()
  await seedPaymentMethods()
  await seedCourses()
  await seedContent()
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
