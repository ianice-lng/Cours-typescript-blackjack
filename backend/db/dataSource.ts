import { DataSource } from 'typeorm'
import { gameEntity } from './gameEntity.ts'

export const dataSource = new DataSource({
  type: 'better-sqlite3',
  database: 'blackjack.db',
  entities: [gameEntity],
  // crée / met à jour les tables tout seul au démarrage (pratique en dev, à éviter en prod)
  synchronize: true
})

export const gameRepository = dataSource.getRepository(gameEntity)
