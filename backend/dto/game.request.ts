import { Type } from 'class-transformer'
import { IsInt, Min } from 'class-validator'

export class CreateGameDto {
  @IsInt()
  @Min(1)
  bet!: number
}

export class GameParamsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  gameId!: number
}

export class PlayerParamsDto extends GameParamsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  playerId!: number
}
