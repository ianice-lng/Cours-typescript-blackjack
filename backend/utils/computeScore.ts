import { type Card } from '../types.ts'

// Valet, Dame, Roi = 10 / As = 11, ou 1 si on dépasse 21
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
