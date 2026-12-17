import { type Card, type game } from '../types.ts'
import { type CreateGameDto } from '../dto/game.request.ts'
import * as gameRepository from '../repositories/game.repository.ts'
import { setupGame } from '../game/setup.ts'
import { playUserGame, standUserGame } from '../game/play.ts'
import { NotFoundError } from '../errors.ts'

/**
 * Crée une partie et l'enregistre en base.
 *
 * @param dto - Corps validé de la requête. Sans nom, le joueur s'appelle `Player 1`.
 * @returns La partie enregistrée, avec son `id`.
 */
export const createGame =async (dto: CreateGameDto): Promise<game> => {
  const newGame = setupGame(dto.playerName ?? 'Player 1')
  return gameRepository.insert(newGame)
}

/**
 * Charge une partie depuis la base.
 *
 * @param gameId - Identifiant de la partie.
 * @returns La partie trouvée.
 * @throws {@link NotFoundError} si la partie n'existe pas.
 */
export const getGame =async (gameId: number): Promise<game> => {
  const game = await gameRepository.findById(gameId)
  if(game === null) {
    throw new NotFoundError('Game not found')
  }
  return game
}

/**
 * Fait tirer une carte au joueur, puis enregistre la partie.
 *
 * @param gameId - Identifiant de la partie.
 * @param playerId - Identifiant du joueur.
 * @returns La carte tirée et la partie à jour.
 * @throws {@link NotFoundError} si la partie n'existe pas.
 * @throws Les mêmes erreurs que {@link playUserGame}.
 */
export const hit =async (gameId: number, playerId: number): Promise<{ card: Card, game: game }> => {
  const game = await getGame(gameId)
  const card = playUserGame(game, playerId)
  return { card, game: await gameRepository.update(game) }
}

/**
 * Termine le tour du joueur, puis enregistre la partie.
 *
 * @param gameId - Identifiant de la partie.
 * @param playerId - Identifiant du joueur.
 * @returns La partie à jour.
 * @throws {@link NotFoundError} si la partie n'existe pas.
 * @throws Les mêmes erreurs que {@link standUserGame}.
 */
export const stand =async (gameId: number, playerId: number): Promise<game> => {
  const game = await getGame(gameId)
  standUserGame(game, playerId)
  return gameRepository.update(game)
}
