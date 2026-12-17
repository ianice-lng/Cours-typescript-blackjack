import { EntitySchema } from 'typeorm'
import { type game } from '../types.ts'

export const gameEntity = new EntitySchema<game>({
  name: 'game',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true
    },
    accountId: {
      type: Number,
      nullable: true
    },
    bet: {
      type: Number,
      default: 0
    },
    state: {
      type: String
    },
    Users: {
      type: 'simple-json'
    },
    Bot: {
      type: 'simple-json'
    }
  }
})
