import { type Card, listCardsColor } from '../types.js'
import { pickRandom } from './pickRandom.js'

export const createCard = (): Card => {
  return {
    value: Math.floor(Math.random() * 13) + 1,
    color: pickRandom(listCardsColor)
  }
}
