import 'reflect-metadata'
import fastify from 'fastify'
import { dataSource } from './db/dataSource.ts'
import { gameController } from './controllers/game.controller.ts'
import { accountController } from './controllers/account.controller.ts'

const server = fastify({ logger: true })

server.get('/ping', async (request, reply): Promise<string> => {
  return 'pong\n'
})

server.register(accountController)
server.register(gameController)

await dataSource.initialize()

server.listen({ port: 8080 }, (err, address) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }
  console.log(`Server listening at ${address}`)
})
