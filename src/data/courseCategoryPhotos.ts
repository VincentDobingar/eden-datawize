export interface CategoryPhoto {
  url: string
  alt: string
}

/**
 * One representative, topic-matching Pexels photo per course category (free license,
 * no attribution required). Falls back to `analytics` for any category not listed here.
 */
export const CATEGORY_PHOTOS: Record<string, CategoryPhoto> = {
  analytics: { url: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Analyse de données sur tableur' },
  programming: { url: 'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Code affiché sur un écran' },
  bi: { url: 'https://images.pexels.com/photos/10020092/pexels-photo-10020092.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Tableau de bord analytique sur tablette' },
  dataScience: { url: 'https://images.pexels.com/photos/34804005/pexels-photo-34804005.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: "Interface de code et d'analyse de données sur ordinateur portable" },
  statistics: { url: 'https://images.pexels.com/photos/3912976/pexels-photo-3912976.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Graphique statistique affiché sur un écran' },
  visualization: { url: 'https://images.pexels.com/photos/669621/pexels-photo-669621.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: 'Graphiques colorés de visualisation de données' },
  ai: { url: 'https://images.pexels.com/photos/17483868/pexels-photo-17483868.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: "Illustration d'intelligence artificielle" },
  meal: { url: 'https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1200', alt: "Équipe analysant des résultats d'enquête" },
}
