import { createCard } from '../utils/index.js'
import { type Card, type game } from '../types.js'
export const playUserGame = (game: game, userId: number): Card => {

  const newCard = createCard()
  if(game.Users[userId] === undefined) {
    throw new Error('User not found')
  }
  game.Users[userId].score += newCard.value
  game.Users[userId].hand.push(newCard)
  if(game.Users[userId].score > 21) {
    game.Users[userId].state = 'finished'
  }


  return newCard
}

export const playBotGame = (game: game): Card => {

  const newCard = createCard()
  game.Bot.score += newCard.value
  game.Bot.hand.push(newCard)
  if(game.Bot.score > 17) {
    game.Bot.state = 'finished'
  }

  return newCard
}

