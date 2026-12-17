export class NotFoundError extends Error {
  statusCode = 404
}

export class GameRuleError extends Error {
  statusCode = 409
}
