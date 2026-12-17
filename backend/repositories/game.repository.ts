import { type game } from '../types.ts'
import { dataSource } from '../db/dataSource.ts'
import { gameEntity } from '../db/gameEntity.ts'

const repository = dataSource.getRepository(gameEntity)

export const findById = async (gameId: number): Promise<game | null> => {
  return repository.findOneBy({ id: gameId })
}

export const insert = async (newGame: Omit<game, 'id'>): Promise<game> => {
  return repository.save(newGame)
}

export const update = async (game: game): Promise<game> => {
  return repository.save(game)
}
