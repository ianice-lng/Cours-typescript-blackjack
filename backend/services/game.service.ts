import { type Card, type game } from '../types.ts'
import { type CreateGameDto } from '../dto/game.dto.ts'
import * as gameRepository from '../repositories/game.repository.ts'
import { setupGame } from '../game/setup.ts'
import { playUserGame, standUserGame } from '../game/play.ts'
import { NotFoundError } from '../errors.ts'

export const createGame = async (dto: CreateGameDto): Promise<game> => {
  const newGame = setupGame(dto.playerName ?? 'Player 1')
  return gameRepository.insert(newGame)
}

export const getGame = async (gameId: number): Promise<game> => {
  const game = await gameRepository.findById(gameId)
  if(game === null) {
    throw new NotFoundError('Game not found')
  }
  return game
}

export const hit = async (gameId: number, playerId: number): Promise<{ card: Card, game: game }> => {
  const game = await getGame(gameId)
  const card = playUserGame(game, playerId)
  return { card, game: await gameRepository.update(game) }
}

export const stand = async (gameId: number, playerId: number): Promise<game> => {
  const game = await getGame(gameId)
  standUserGame(game, playerId)
  return gameRepository.update(game)
}
