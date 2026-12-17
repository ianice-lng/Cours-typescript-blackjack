import { type ListCardsColor, type gameState, type userState, type userResult } from '../types.ts'

export type CardDto = {
  value: number
  color: ListCardsColor
}

export type PlayerDto = {
  id: number
  name: string
  score: number
  hand: CardDto[]
  state: userState
  result: userResult
}

export type BotDto = Pick<PlayerDto, 'score' | 'hand' | 'state'>

export type GameDto = {
  id: number
  bet: number
  state: gameState
  players: PlayerDto[]
  bot: BotDto
}

export type HitResponseDto = {
  card: CardDto
  game: GameDto
}
