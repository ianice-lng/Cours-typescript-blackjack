import { createCard, computeScore, httpError } from '../utils/index.ts'
import { type Card, type game, type User } from '../types.ts'

const findUser = (game: game, userId: number): User => {
  if(game.state === 'finished') {
    throw httpError(400, 'Game already finished')
  }
  const user = game.Users.find((user) => user.id === userId)
  if(user === undefined) {
    throw httpError(404, 'User not found')
  }
  if(user.state === 'finished') {
    throw httpError(400, 'User already finished')
  }
  return user
}

// "hit" : le joueur tire une carte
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

// "stand" : le joueur s'arrête
export const standUserGame = (game: game, userId: number): void => {

  const user = findUser(game, userId)
  user.state = 'finished'

  finishGameIfReady(game)
}

// le bot tire tant qu'il a moins de 17
export const playBotGame = (game: game): void => {

  while(game.Bot.score < 17) {
    game.Bot.hand.push(createCard())
    game.Bot.score = computeScore(game.Bot.hand)
  }
  game.Bot.state = 'finished'
}

const computeResults = (game: game): void => {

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

// quand tous les joueurs ont fini : le bot joue puis on calcule les résultats
export const finishGameIfReady = (game: game): void => {

  const allFinished = game.Users.every((user) => user.state === 'finished')
  if(!allFinished) {
    return
  }

  // si tout le monde a dépassé 21, le bot n'a pas besoin de tirer
  const allBusted = game.Users.every((user) => user.score > 21)
  if(!allBusted) {
    playBotGame(game)
  }
  game.Bot.state = 'finished'

  computeResults(game)
  game.state = 'finished'
}
