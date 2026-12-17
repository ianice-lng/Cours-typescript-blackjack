import type { GameDto, HitResponseDto } from '../../backend/dto/game.dto.ts'
import type { AccountDto, SessionDto } from '../../backend/dto/account.dto.ts'

const SERVER_DOWN = 'Le serveur ne répond pas. Lance le backend avec npm run dev dans le dossier backend.'
const TOKEN_KEY = 'token'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export const hasToken = (): boolean => {
  return localStorage.getItem(TOKEN_KEY) !== null
}

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/**
 * Appelle le backend via le proxy `/api` de Vite et renvoie le JSON de la réponse.
 * Le jeton de session est envoyé s'il existe, et il est oublié si le backend répond 401.
 *
 * @param path - Chemin de la route, sans le préfixe `/api`.
 * @param method - Méthode HTTP, `GET` par défaut.
 * @param body - Corps envoyé en JSON, s'il y en a un.
 * @returns Le corps de la réponse, typé en `T` sans vérification à l'exécution.
 * @throws {@link ApiError} avec le message d'erreur du backend et le code HTTP.
 * @throws Error si le serveur ne répond pas.
 */
const request = async <T>(path: string, method: 'GET' | 'POST' = 'GET', body?: unknown): Promise<T> => {
  const headers: Record<string, string> = {}
  const token = localStorage.getItem(TOKEN_KEY)
  if(token !== null) {
    headers.Authorization = `Bearer ${token}`
  }
  if(body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response: Response
  try {
    response = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new Error(SERVER_DOWN)
  }

  const data = parseJson(await response.text())

  if(!response.ok) {
    if(response.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
    }
    if(typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      throw new ApiError(data.message, response.status)
    }
    throw new Error(SERVER_DOWN)
  }

  return data as T
}

const openSession = async (path: string, username: string, password: string): Promise<AccountDto> => {
  const session = await request<SessionDto>(path, 'POST', { username, password })
  localStorage.setItem(TOKEN_KEY, session.token)
  return session.account
}

export const login = (username: string, password: string): Promise<AccountDto> => {
  return openSession('/auth/login', username, password)
}

export const register = (username: string, password: string): Promise<AccountDto> => {
  return openSession('/auth/register', username, password)
}

export const logout = async (): Promise<void> => {
  await request('/auth/logout', 'POST').catch(() => null)
  localStorage.removeItem(TOKEN_KEY)
}

export const getMe = (): Promise<AccountDto> => {
  return request<AccountDto>('/auth/me')
}

export const createGame = (bet: number): Promise<GameDto> => {
  return request<GameDto>('/games', 'POST', { bet })
}

export const hitCard = (gameId: number, playerId: number): Promise<HitResponseDto> => {
  return request(`/games/${gameId}/players/${playerId}/hit`, 'POST')
}

export const standGame = (gameId: number, playerId: number): Promise<GameDto> => {
  return request<GameDto>(`/games/${gameId}/players/${playerId}/stand`, 'POST')
}
