// Fastify lit statusCode pour choisir le code HTTP de la réponse
export const httpError = (statusCode: number, message: string): Error => {
  return Object.assign(new Error(message), { statusCode })
}
