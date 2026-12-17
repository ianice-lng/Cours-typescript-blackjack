import { type FastifyInstance } from 'fastify'
import * as gameService from '../services/game.service.ts'
import * as accountService from '../services/account.service.ts'
import { toGamePresenter, toHitResponsePresenter } from '../presenters/game.presenter.ts'
import { type GameDto, type HitResponseDto } from '../dto/game.dto.ts'
import { CreateGameDto, GameParamsDto, PlayerParamsDto } from '../dto/game.request.ts'
import { validateDto } from '../utils/validateDto.ts'

/**
 * Plugin Fastify qui déclare les routes d'une partie. Toutes demandent
 * d'être connecté avec l'en-tête `Authorization: Bearer <jeton>` :
 * - `POST /games` retire la mise du solde et crée une partie ;
 * - `GET /games/:gameId` renvoie une partie ;
 * - `POST /games/:gameId/players/:playerId/hit` fait tirer une carte au joueur ;
 * - `POST /games/:gameId/players/:playerId/stand` termine le tour du joueur.
 *
 * @param server - Instance Fastify sur laquelle les routes sont enregistrées.
 */
export const gameController = async (server: FastifyInstance) => {

  server.post('/games', async (request, reply): Promise<GameDto> => {
    const account = await accountService.authenticate(request.headers.authorization)
    const body = await validateDto(CreateGameDto, request.body ?? {})
    const game = await gameService.createGame(account, body)
    reply.code(201)
    return toGamePresenter(game)
  })

  server.get('/games/:gameId', async (request): Promise<GameDto> => {
    const account = await accountService.authenticate(request.headers.authorization)
    const params = await validateDto(GameParamsDto, request.params)
    const game = await gameService.getGame(account, params.gameId)
    return toGamePresenter(game)
  })

  server.post('/games/:gameId/players/:playerId/hit', async (request): Promise<HitResponseDto> => {
    const account = await accountService.authenticate(request.headers.authorization)
    const params = await validateDto(PlayerParamsDto, request.params)
    const { card, game } = await gameService.hit(account, params.gameId, params.playerId)
    return toHitResponsePresenter(card, game)
  })

  server.post('/games/:gameId/players/:playerId/stand', async (request): Promise<GameDto> => {
    const account = await accountService.authenticate(request.headers.authorization)
    const params = await validateDto(PlayerParamsDto, request.params)
    const game = await gameService.stand(account, params.gameId, params.playerId)
    return toGamePresenter(game)
  })
}
