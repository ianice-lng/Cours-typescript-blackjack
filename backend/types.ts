export const listCardsColor: readonly string[] = ['Hearts', 'Diamonds', 'Clubs', 'Spades']
export type ListCardsColor = typeof listCardsColor[number]

export type Card = {
  value: number
  color: ListCardsColor
}



export interface game {
  id: number
  
  Users: User[]
  Bot: User
}


export type User = {
  id: number
  name: string
  score: number
  hand: Card[]
  state: userState
}

export type userState = 'inProgress' | 'finished'