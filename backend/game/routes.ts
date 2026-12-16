import { type FastifyInstance } from 'fastify'
import { type game } from '../types.ts'
import { setupGame, getGame } from './setup.ts'
import { playUserGame, standUserGame } from './play.ts'
import { gameRepository } from '../db/dataSource.ts'
import { httpError } from '../utils/index.ts'

type GameParams = { gameId: number }
type UserParams = { gameId: number, userId: number }

// Fastify convertit et vérifie les paramètres d'URL grâce à ces schémas
const gameParamsSchema = {
  type: 'object',
  properties: {
    gameId: { type: 'integer' }
  },
  required: ['gameId']
}

const userParamsSchema = {
  type: 'object',
  properties: {
    gameId: { type: 'integer' },
    userId: { type: 'integer' }
  },
  required: ['gameId', 'userId']
}

const loadGame = async (gameId: number): Promise<game> => {
  const game = await getGame(gameId)
  if(game === null) {
    throw httpError(404, 'Game not found')
  }
  return game
}

export const gameRoutes = async (server: FastifyInstance) => {

  // nouvelle partie
  server.post('/games', async (request, reply) => {
    const newGame = await setupGame()
    reply.code(201)
    return newGame
  })

  server.get<{ Params: GameParams }>('/games/:gameId', { schema: { params: gameParamsSchema } }, async (request) => {
    return loadGame(request.params.gameId)
  })

  // le joueur tire une carte
  server.post<{ Params: UserParams }>('/games/:gameId/users/:userId/hit', { schema: { params: userParamsSchema } }, async (request) => {
    const game = await loadGame(request.params.gameId)
    const card = playUserGame(game, request.params.userId)
    await gameRepository.save(game)
    return { card, game }
  })

  // le joueur s'arrête
  server.post<{ Params: UserParams }>('/games/:gameId/users/:userId/stand', { schema: { params: userParamsSchema } }, async (request) => {
    const game = await loadGame(request.params.gameId)
    standUserGame(game, request.params.userId)
    await gameRepository.save(game)
    return game
  })
}
