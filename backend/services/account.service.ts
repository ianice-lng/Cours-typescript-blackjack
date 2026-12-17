import { type Account } from '../types.ts'
import { type CredentialsDto } from '../dto/account.request.ts'
import * as accountRepository from '../repositories/account.repository.ts'
import * as sessionRepository from '../repositories/session.repository.ts'
import { createToken, hashPassword, hashToken, verifyPassword } from '../utils/auth.ts'
import { ConflictError, UnauthorizedError } from '../errors.ts'

const STARTING_CHIPS = 1000
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000

type LoggedIn = {
  token: string
  account: Account
}

const openSession = async (account: Account): Promise<LoggedIn> => {
  const token = createToken()
  await sessionRepository.insert({
    tokenHash: hashToken(token),
    userId: account.id,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS)
  })
  return { token, account }
}

const readToken = (authorization: string | undefined): string => {
  if(authorization === undefined || !authorization.startsWith('Bearer ')) {
    return ''
  }
  return authorization.slice('Bearer '.length)
}

/**
 * Crée un compte avec 1000 jetons, puis ouvre une session.
 *
 * @param dto - Pseudo et mot de passe validés.
 * @returns Le jeton de session et le compte créé.
 * @throws {@link ConflictError} si le pseudo est déjà pris.
 */
export const register = async (dto: CredentialsDto): Promise<LoggedIn> => {
  const existing = await accountRepository.findByUsername(dto.username)
  if(existing !== null) {
    throw new ConflictError('Username already taken')
  }

  const account = await accountRepository.insert({
    username: dto.username,
    passwordHash: await hashPassword(dto.password),
    chips: STARTING_CHIPS
  })
  return openSession(account)
}

/**
 * Vérifie le pseudo et le mot de passe, puis ouvre une session de 30 jours.
 *
 * @param dto - Pseudo et mot de passe validés.
 * @returns Le jeton de session et le compte.
 * @throws {@link UnauthorizedError} si le pseudo ou le mot de passe est faux.
 */
export const login = async (dto: CredentialsDto): Promise<LoggedIn> => {
  const account = await accountRepository.findByUsername(dto.username)
  if(account === null || !(await verifyPassword(dto.password, account.passwordHash))) {
    throw new UnauthorizedError('Wrong username or password')
  }
  return openSession(account)
}

export const logout = async (authorization: string | undefined): Promise<void> => {
  const token = readToken(authorization)
  if(token !== '') {
    await sessionRepository.deleteByTokenHash(hashToken(token))
  }
}

/**
 * Retrouve le compte connecté à partir de l'en-tête `Authorization: Bearer <jeton>`.
 *
 * @param authorization - Valeur de l'en-tête `Authorization`.
 * @returns Le compte connecté.
 * @throws {@link UnauthorizedError} si l'en-tête manque, si le jeton est inconnu ou si la session a expiré.
 */
export const authenticate = async (authorization: string | undefined): Promise<Account> => {
  const token = readToken(authorization)
  const session = token === '' ? null : await sessionRepository.findByTokenHash(hashToken(token))
  if(session === null || session.expiresAt.getTime() < Date.now()) {
    throw new UnauthorizedError('Not logged in')
  }

  const account = await accountRepository.findById(session.userId)
  if(account === null) {
    throw new UnauthorizedError('Not logged in')
  }
  return account
}
