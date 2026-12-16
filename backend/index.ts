import fastify from 'fastify'
import { dataSource } from './db/dataSource.ts'
import { gameRoutes } from './game/routes.ts'

const server = fastify({ logger: true })

server.get('/ping', async (request, reply): Promise<string> => {
  return 'pong\n'
})

server.register(gameRoutes)

// on se connecte à SQLite avant d'accepter des requêtes
await dataSource.initialize()

server.listen({ port: 8080 }, (err, address) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }
  console.log(`Server listening at ${address}`)
})
