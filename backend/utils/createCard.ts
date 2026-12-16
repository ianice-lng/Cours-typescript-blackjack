import { type Card, listCardsColor } from '../types.ts'
import { pickRandom } from './pickRandom.ts'

export const createCard = (): Card => {
  return {
    value: Math.floor(Math.random() * 13) + 1,
    color: pickRandom(listCardsColor)
  }
}
