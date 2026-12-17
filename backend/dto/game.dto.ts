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
  state: gameState
  players: PlayerDto[]
  bot: BotDto
}

export type HitResponseDto = {
  card: CardDto
  game: GameDto
}

export type CreateGameDto = {
  playerName?: string
}

export type GameParamsDto = {
  gameId: number
}

export type PlayerParamsDto = GameParamsDto & {
  playerId: number
}

export const createGameSchema = {
  type: ['object', 'null'],
  properties: {
    playerName: { type: 'string', minLength: 1, maxLength: 20 }
  },
  additionalProperties: false
}

export const gameParamsSchema = {
  type: 'object',
  properties: {
    gameId: { type: 'integer', minimum: 1 }
  },
  required: ['gameId']
}

export const playerParamsSchema = {
  type: 'object',
  properties: {
    gameId: { type: 'integer', minimum: 1 },
    playerId: { type: 'integer', minimum: 1 }
  },
  required: ['gameId', 'playerId']
}
