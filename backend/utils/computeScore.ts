import { type Card } from '../types.ts'

/**
 * Calcule le score d'une main au blackjack. Les figures valent 10.
 * Un as vaut 11, ou 1 si le score dépasserait 21.
 *
 * @param hand - Cartes de la main.
 * @returns Le score de la main.
 */
export const computeScore = (hand: Card[]): number => {
  let score = 0
  let aces = 0

  for (const card of hand) {
    if(card.value === 1) {
      aces++
      score += 11
    } else {
      score += Math.min(card.value, 10)
    }
  }

  while(score > 21 && aces > 0) {
    score -= 10
    aces--
  }

  return score
}
