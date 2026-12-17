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

export const standUserGame = (game: game, userId: number): void => {

  const user = findUser(game, userId)
  user.state = 'finished'

  finishGameIfReady(game)
}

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
