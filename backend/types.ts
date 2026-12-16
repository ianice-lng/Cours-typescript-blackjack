export const listCardsColor = ['Hearts', 'Diamonds', 'Clubs', 'Spades'] as const satisfies readonly string[]
export type ListCardsColor = typeof listCardsColor[number]

// value : 1 = As, 2 à 10, 11 = Valet, 12 = Dame, 13 = Roi
export type Card = {
  value: number
  color: ListCardsColor
}

export type gameState = 'inProgress' | 'finished'

export interface game {
  id: number
  state: gameState
  Users: User[]
  Bot: User
}

export type User = {
  id: number
  name: string
  score: number
  hand: Card[]
  state: userState
  result: userResult
}

export type userState = 'inProgress' | 'finished'

export type userResult = 'pending' | 'win' | 'lose' | 'draw'
