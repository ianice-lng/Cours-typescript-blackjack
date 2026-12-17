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

/**
 * Enregistre une partie, seulement si elle est encore en cours en base.
 * Deux requêtes simultanées ne peuvent donc pas terminer la même partie deux fois.
 *
 * @param game - Partie modifiée.
 * @returns `true` si la partie a été enregistrée, `false` si elle était déjà terminée.
 */
export const update = async (game: game): Promise<boolean> => {
  const result = await repository.update(
    { id: game.id, state: 'inProgress' },
    { state: game.state, Users: game.Users, Bot: game.Bot }
  )
  return result.affected === 1
}
