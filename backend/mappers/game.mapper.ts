import { type Card, type game, type User } from '../types.ts'
import { type BotDto, type CardDto, type GameDto, type PlayerDto } from '../dto/game.dto.ts'

export const toCardDto = (card: Card): CardDto => {
  return {
    value: card.value,
    color: card.color
  }
}

export const toPlayerDto = (user: User): PlayerDto => {
  return {
    id: user.id,
    name: user.name,
    score: user.score,
    hand: user.hand.map(toCardDto),
    state: user.state,
    result: user.result
  }
}

export const toBotDto = (bot: User): BotDto => {
  return {
    score: bot.score,
    hand: bot.hand.map(toCardDto),
    state: bot.state
  }
}

export const toGameDto = (game: game): GameDto => {
  return {
    id: game.id,
    state: game.state,
    players: game.Users.map(toPlayerDto),
    bot: toBotDto(game.Bot)
  }
}
