import { DataSource } from 'typeorm'
import { gameEntity } from './gameEntity.ts'
import { accountEntity } from './accountEntity.ts'
import { sessionEntity } from './sessionEntity.ts'

export const dataSource = new DataSource({
  type: 'better-sqlite3',
  database: 'blackjack.db',
  entities: [gameEntity, accountEntity, sessionEntity],
  synchronize: true
})
