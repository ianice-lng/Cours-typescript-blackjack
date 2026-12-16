import { DataSource } from 'typeorm'
import { gameEntity } from './gameEntity.ts'

export const dataSource = new DataSource({
  type: 'better-sqlite3',
  database: 'blackjack.db',
  entities: [gameEntity],
  synchronize: true
})

export const gameRepository = dataSource.getRepository(gameEntity)
