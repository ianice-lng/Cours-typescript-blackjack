import { Expose, Type, plainToInstance } from 'class-transformer'
import { type Card, type game, type gameState, type ListCardsColor, type userResult, type userState } from '../types.ts'
import { type BotDto, type CardDto, type GameDto, type HitResponseDto, type PlayerDto } from '../dto/game.dto.ts'

export class CardPresenter implements CardDto {
  @Expose()
  value!: number

  @Expose()
  color!: ListCardsColor
}

export class PlayerPresenter implements PlayerDto {
  @Expose()
  id!: number

  @Expose()
  name!: string

  @Expose()
  score!: number

  @Expose()
  @Type(() => CardPresenter)
  hand!: CardPresenter[]

  @Expose()
  state!: userState

  @Expose()
  result!: userResult
}

export class BotPresenter implements BotDto {
  @Expose()
  score!: number

  @Expose()
  @Type(() => CardPresenter)
  hand!: CardPresenter[]

  @Expose()
  state!: userState
}

export class GamePresenter implements GameDto {
  @Expose()
  id!: number

  @Expose()
  bet!: number

  @Expose()
  state!: gameState

  @Expose({ name: 'Users' })
  @Type(() => PlayerPresenter)
  players!: PlayerPresenter[]

  @Expose({ name: 'Bot' })
  @Type(() => BotPresenter)
  bot!: BotPresenter
}

export class HitResponsePresenter implements HitResponseDto {
  @Expose()
  @Type(() => CardPresenter)
  card!: CardPresenter

  @Expose()
  @Type(() => GamePresenter)
  game!: GamePresenter
}

const options = { excludeExtraneousValues: true }

/**
 * Transforme une partie du domaine en réponse d'API. Seuls les champs `@Expose()`
 * sont gardés, et `Users` et `Bot` deviennent `players` et `bot`.
 *
 * @param game - Partie du domaine.
 * @returns La partie au format de l'API.
 */
export const toGamePresenter = (game: game): GamePresenter => {
  return plainToInstance(GamePresenter, game, options)
}

/**
 * Construit la réponse de la route `hit` : la carte tirée et la partie à jour.
 *
 * @param card - Carte tirée.
 * @param game - Partie après le tirage.
 * @returns La réponse au format de l'API.
 */
export const toHitResponsePresenter = (card: Card, game: game): HitResponsePresenter => {
  return plainToInstance(HitResponsePresenter, { card, game }, options)
}
