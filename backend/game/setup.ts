import { type game } from '../types.ts'
import { createCard, computeScore } from '../utils/index.ts'
import { gameRepository } from '../db/dataSource.ts'
import { finishGameIfReady } from './play.ts'

export const setupGame = async (): Promise<game> => {

  // pas d'id : c'est SQLite qui le génère au save
  const newGame: Omit<game, 'id'> = {
    state: 'inProgress',
    Users: [{
      id: 1,
      name: 'Player 1',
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
    // blackjack direct : le joueur n'a plus rien à faire
    if(user.score === 21) {
      user.state = 'finished'
    }
  }

  newGame.Bot.hand.push(createCard())
  newGame.Bot.score = computeScore(newGame.Bot.hand)

  const savedGame = await gameRepository.save(newGame)
  finishGameIfReady(savedGame)

  return gameRepository.save(savedGame)
}

export const getGame = async (gameId: number): Promise<game | null> => {
  return gameRepository.findOneBy({ id: gameId })
}
