export const listCardsColor = ['Hearts', 'Diamonds', 'Clubs', 'Spades'] as const satisfies readonly string[]
export type ListCardsColor = typeof listCardsColor[number]

export type Card = {
  value: number
  color: ListCardsColor
}

export type gameState = 'inProgress' | 'finished'

export interface game {
  id: number
  accountId: number | null
  bet: number
  state: gameState
  Users: User[]
  Bot: User
}

export interface User {
  id: number
  name: string
  score: number
  hand: Card[]
  state: userState
  result: userResult
}

export type userState = 'inProgress' | 'finished'

export type userResult = 'pending' | 'win' | 'lose' | 'draw'

export interface Account {
  id: number
  username: string
  passwordHash: string
  chips: number
  createdAt: Date
}

export interface Session {
  id: number
  tokenHash: string
  userId: number
  expiresAt: Date
}
