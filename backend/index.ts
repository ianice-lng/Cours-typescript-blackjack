import fastify from 'fastify'
import { type Card, type ListCardsColor, listCardsColor } from './types.js'
const server = fastify()









server.listen({ port: 8080 }, (err, address) => {
  if (err) {
    console.error(err)
    process.exit(1)
  }
  console.log(`Server listening at ${address}`)
})

