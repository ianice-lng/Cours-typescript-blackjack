import { type Account, type Card, type game } from '../types.ts'
import { type CreateGameDto } from '../dto/game.request.ts'
import * as gameRepository from '../repositories/game.repository.ts'
import * as accountRepository from '../repositories/account.repository.ts'
import { setupGame } from '../game/setup.ts'
import { playUserGame, standUserGame } from '../game/play.ts'
import { computeWinnings } from '../game/winnings.ts'
import { GameRuleError, NotFoundError } from '../errors.ts'

const payWinnings = async (game: game): Promise<void> => {
  if(game.state !== 'finished' || game.accountId === null) {
    return
  }
  const winnings = computeWinnings(game)
  if(winnings > 0) {
    await accountRepository.deposit(game.accountId, winnings)
  }
}

const saveGame = async (game: game): Promise<void> => {
  const saved = await gameRepository.update(game)
  if(!saved) {
    throw new GameRuleError('Game already finished')
  }
  await payWinnings(game)
}

/**
 * Retire la mise du solde, crée une partie et l'enregistre en base.
 * Si la partie se termine dès la donne, les gains sont versés tout de suite.
 *
 * @param account - Compte connecté.
 * @param dto - Corps validé de la requête, avec la mise.
 * @returns La partie enregistrée, avec son `id`.
 * @throws {@link GameRuleError} si le solde ne couvre pas la mise.
 */
export const createGame = async (account: Account, dto: CreateGameDto): Promise<game> => {
  const paid = await accountRepository.withdraw(account.id, dto.bet)
  if(!paid) {
    throw new GameRuleError('Not enough money')
  }

  const newGame = await gameRepository.insert(setupGame(account, dto.bet))
  await payWinnings(newGame)
  return newGame
}

/**
 * Charge une partie du compte connecté.
 *
 * @param account - Compte connecté.
 * @param gameId - Identifiant de la partie.
 * @returns La partie trouvée.
 * @throws {@link NotFoundError} si la partie n'existe pas ou appartient à un autre compte.
 */
export const getGame = async (account: Account, gameId: number): Promise<game> => {
  const game = await gameRepository.findById(gameId)
  if(game === null || game.accountId !== account.id) {
    throw new NotFoundError('Game not found')
  }
  return game
}

/**
 * Fait tirer une carte au joueur, puis enregistre la partie.
 * Si la partie se termine, les gains sont versés sur le compte.
 *
 * @param account - Compte connecté.
 * @param gameId - Identifiant de la partie.
 * @param playerId - Identifiant du joueur.
 * @returns La carte tirée et la partie à jour.
 * @throws {@link NotFoundError} si la partie n'existe pas.
 * @throws Les mêmes erreurs que {@link playUserGame}.
 */
export const hit = async (account: Account, gameId: number, playerId: number): Promise<{ card: Card, game: game }> => {
  const game = await getGame(account, gameId)
  const card = playUserGame(game, playerId)
  await saveGame(game)
  return { card, game }
}

/**
 * Termine le tour du joueur, puis enregistre la partie et verse les gains.
 *
 * @param account - Compte connecté.
 * @param gameId - Identifiant de la partie.
 * @param playerId - Identifiant du joueur.
 * @returns La partie à jour.
 * @throws {@link NotFoundError} si la partie n'existe pas.
 * @throws Les mêmes erreurs que {@link standUserGame}.
 */
export const stand = async (account: Account, gameId: number, playerId: number): Promise<game> => {
  const game = await getGame(account, gameId)
  standUserGame(game, playerId)
  await saveGame(game)
  return game
}
