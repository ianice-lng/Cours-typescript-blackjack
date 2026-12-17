import { type game } from '../types.ts'
import { createCard, computeScore } from '../utils/index.ts'
import { finishGameIfReady } from './play.ts'

/**
 * Prépare une nouvelle partie : le joueur reçoit 2 cartes et le bot 1 carte.
 * Si le joueur fait 21 dès la donne, la partie se termine tout de suite.
 *
 * @param playerName - Nom affiché du joueur.
 * @returns La partie, sans `id` : la base de données l'attribue à l'insertion.
 */
export const setupGame =(playerName: string): Omit<game, 'id'> => {

  const newGame: Omit<game, 'id'> = {
    state: 'inProgress',
    Users: [{
      id: 1,
      name: playerName,
      score: 0,
      state: 'inProgress',
      result: 'pending',
      hand: []
    }],
    Bot: {
      id: 3,
      name: 'Bot',
      score: 0,
      state: 'inProgress',
      result: 'pending',
      hand: []
    }
  }

  for (const user of newGame.Users) {
    for (let j = 0; j < 2; j++) {
      user.hand.push(createCard())
    }
    user.score = computeScore(user.hand)
    if(user.score === 21) {
      user.state = 'finished'
    }
  }

  newGame.Bot.hand.push(createCard())
  newGame.Bot.score = computeScore(newGame.Bot.hand)

  finishGameIfReady(newGame)

  return newGame
}
