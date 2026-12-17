import { type FastifyInstance } from 'fastify'
import * as gameService from '../services/game.service.ts'
import { toCardDto, toGameDto } from '../mappers/game.mapper.ts'
import {
  type CreateGameDto,
  type GameDto,
  type GameParamsDto,
  type HitResponseDto,
  type PlayerParamsDto,
  createGameSchema,
  gameParamsSchema,
  playerParamsSchema
} from '../dto/game.dto.ts'

export const gameController = async (server: FastifyInstance) => {

  server.post<{ Body: CreateGameDto | null }>('/games', { schema: { body: createGameSchema } }, async (request, reply): Promise<GameDto> => {
    const game = await gameService.createGame(request.body ?? {})
    reply.code(201)
    return toGameDto(game)
  })

  server.get<{ Params: GameParamsDto }>('/games/:gameId', { schema: { params: gameParamsSchema } }, async (request): Promise<GameDto> => {
    const game = await gameService.getGame(request.params.gameId)
    return toGameDto(game)
  })

  server.post<{ Params: PlayerParamsDto }>('/games/:gameId/players/:playerId/hit', { schema: { params: playerParamsSchema } }, async (request): Promise<HitResponseDto> => {
    const { card, game } = await gameService.hit(request.params.gameId, request.params.playerId)
    return { card: toCardDto(card), game: toGameDto(game) }
  })

  server.post<{ Params: PlayerParamsDto }>('/games/:gameId/players/:playerId/stand', { schema: { params: playerParamsSchema } }, async (request): Promise<GameDto> => {
    const game = await gameService.stand(request.params.gameId, request.params.playerId)
    return toGameDto(game)
  })
}
