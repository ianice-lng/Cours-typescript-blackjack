import { EntitySchema } from 'typeorm'
import { type Session } from '../types.ts'

export const sessionEntity = new EntitySchema<Session>({
  name: 'session',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true
    },
    tokenHash: {
      type: String,
      unique: true
    },
    userId: {
      type: Number
    },
    expiresAt: {
      type: Date
    }
  },
  indices: [{ columns: ['userId'] }]
})
