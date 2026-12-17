import { createCard, computeScore } from '../utils/index.ts'
import { type Card, type game, type User } from '../types.ts'
import { GameRuleError, NotFoundError } from '../errors.ts'

const findUser = (game: game, userId: number): User => {
  if(game.state === 'finished') {
    throw new GameRuleError('Game already finished')
  }
  const user = game.Users.find((user) => user.id === userId)
  if(user === undefined) {
    throw new NotFoundError('Player not found')
  }
  if(user.state === 'finished') {
    throw new GameRuleError('Player already finished')
  }
  return user
}

/**
 * Fait tirer une carte au joueur. Son tour s'arrête s'il atteint ou dépasse 21,
 * et la partie se termine si tous les joueurs ont fini.
 *
 * Modifie `game` directement.
 *
 * @param game - Partie en cours.
 * @param userId - Identifiant du joueur qui tire.
 * @returns La carte tirée.
 * @throws {@link GameRuleError} si la partie ou le tour du joueur est déjà terminé.
 * @throws {@link NotFoundError} si le joueur n'existe pas dans la partie.
 */
export const playUserGame = (game: game, userId: number): Card => {

  const user = findUser(game, userId)
  const newCard = createCard()
  user.hand.push(newCard)
  user.score = computeScore(user.hand)
  if(user.score >= 21) {
    user.state = 'finished'
  }

  finishGameIfReady(game)

  return newCard
}

/**
 * Termine le tour du joueur sans tirer de carte, puis termine la partie
 * si tous les joueurs ont fini.
 *
 * Modifie `game` directement.
 *
 * @param game - Partie en cours.
 * @param userId - Identifiant du joueur qui reste.
 * @throws {@link GameRuleError} si la partie ou le tour du joueur est déjà terminé.
 * @throws {@link NotFoundError} si le joueur n'existe pas dans la partie.
 */
export const standUserGame = (game: game, userId: number): void => {

  const user = findUser(game, userId)
  user.state = 'finished'

  finishGameIfReady(game)
}

/**
 * Fait jouer le bot : il tire tant que son score est inférieur à 17.
 *
 * Modifie `game` directement.
 *
 * @param game - Partie dont tous les joueurs ont fini leur tour.
 */
export const playBotGame = (game: Omit<game, 'id'>): void => {

  while(game.Bot.score < 17) {
    game.Bot.hand.push(createCard())
    game.Bot.score = computeScore(game.Bot.hand)
  }
  game.Bot.state = 'finished'
}

const computeResults = (game: Omit<game, 'id'>): void => {

  for (const user of game.Users) {
    if(user.score > 21) {
      user.result = 'lose'
    } else if(game.Bot.score > 21 || user.score > game.Bot.score) {
      user.result = 'win'
    } else if(user.score === game.Bot.score) {
      user.result = 'draw'
    } else {
      user.result = 'lose'
    }
  }
}

/**
 * Termine la partie si tous les joueurs ont fini leur tour : le bot joue,
 * sauf si tous les joueurs ont dépassé 21, puis chaque joueur reçoit
 * son résultat (`win`, `lose` ou `draw`). Ne fait rien sinon.
 *
 * Modifie `game` directement.
 *
 * @param game - Partie à vérifier.
 */
export const finishGameIfReady = (game: Omit<game, 'id'>): void => {

  const allFinished = game.Users.every((user) => user.state === 'finished')
  if(!allFinished) {
    return
  }

  const allBusted = game.Users.every((user) => user.score > 21)
  if(!allBusted) {
    playBotGame(game)
  }
  game.Bot.state = 'finished'

  computeResults(game)
  game.state = 'finished'
}
