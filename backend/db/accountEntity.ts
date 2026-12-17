import { EntitySchema } from 'typeorm'
import { type Account } from '../types.ts'

export const accountEntity = new EntitySchema<Account>({
  name: 'user',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true
    },
    username: {
      type: String,
      unique: true
    },
    passwordHash: {
      type: String
    },
    chips: {
      type: Number
    },
    createdAt: {
      type: Date,
      createDate: true
    }
  }
})
