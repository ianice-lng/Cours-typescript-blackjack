import { EntitySchema } from 'typeorm'
import { type game } from '../types.ts'

// EntitySchema = la version de TypeORM sans décorateurs (@Entity, @Column),
// que node index.ts ne sait pas lire
export const gameEntity = new EntitySchema<game>({
  name: 'game',
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true
    },
    state: {
      type: String
    },
    // simple-json : l'objet est stocké en texte JSON dans la colonne
    Users: {
      type: 'simple-json'
    },
    Bot: {
      type: 'simple-json'
    }
  }
})
