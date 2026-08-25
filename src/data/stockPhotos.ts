export interface StockPhoto {
  id: number
  url: string
  alt: string
}

/**
 * Free-license Pexels stock photography (pexels.com, no attribution required), used as
 * placeholders until real Eden Datawize photography exists. Swap these for real photos,
 * same shape, whenever they're available — nothing else in the app needs to change.
 */
export const stockPhotos: StockPhoto[] = [
  { id: 31820972, url: 'https://images.pexels.com/photos/31820972/pexels-photo-31820972.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Session de formation en salle de classe' },
  { id: 20209020, url: 'https://images.pexels.com/photos/20209020/pexels-photo-20209020.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Professionnelle travaillant sur ordinateur au bureau à Kinshasa' },
  { id: 30689114, url: 'https://images.pexels.com/photos/30689114/pexels-photo-30689114.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Équipe collaborant lors d\'une réunion de formation à Lagos' },
  { id: 30678211, url: 'https://images.pexels.com/photos/30678211/pexels-photo-30678211.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Professionnel concentré sur son ordinateur portable à Lagos' },
  { id: 19579914, url: 'https://images.pexels.com/photos/19579914/pexels-photo-19579914.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Célébration de remise de diplômes' },
  { id: 11798250, url: 'https://images.pexels.com/photos/11798250/pexels-photo-11798250.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: "Gros plan de graphiques de données sur un écran" },
  { id: 19805876, url: 'https://images.pexels.com/photos/19805876/pexels-photo-19805876.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Développeur codant sur ordinateur à Nairobi' },
  { id: 30688596, url: 'https://images.pexels.com/photos/30688596/pexels-photo-30688596.jpeg?auto=compress&cs=tinysrgb&w=1600', alt: 'Groupe de professionnels en discussion lors d\'une formation à Lagos' },
]

export function getStockPhoto(id: number): StockPhoto {
  const photo = stockPhotos.find((p) => p.id === id)
  if (!photo) throw new Error(`Unknown stock photo id: ${id}`)
  return photo
}
