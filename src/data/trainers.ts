import type { Trainer } from './types'

/**
 * No trainer profiles have been confirmed by Eden Datawize yet.
 * Kept as an empty, typed array so the Trainers page renders its
 * honest empty state instead of fabricated profiles.
 */
export const trainers: Trainer[] = []

export function getTrainerBySlug(slug: string): Trainer | undefined {
  return trainers.find((t) => t.slug === slug)
}
