import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, Length, Min } from 'class-validator'

export class CreateGameDto {
  @IsOptional()
  @IsString()
  @Length(1, 20)
  playerName?: string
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
