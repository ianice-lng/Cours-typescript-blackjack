import type { GameDto, HitResponseDto } from '../../backend/dto/game.dto.ts'

const SERVER_DOWN = 'Le serveur ne répond pas. Lance le backend avec npm run dev dans le dossier backend.'

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/**
 * Appelle le backend via le proxy `/api` de Vite et renvoie le JSON de la réponse.
 *
 * @param path - Chemin de la route, sans le préfixe `/api`.
 * @param method - Méthode HTTP, `GET` par défaut.
 * @returns Le corps de la réponse, typé en `T` sans vérification à l'exécution.
 * @throws Error avec le message d'erreur du backend, ou un message
 * indiquant que le serveur ne répond pas.
 */
const request =async <T>(path: string, method: 'GET' | 'POST' = 'GET'): Promise<T> => {
  let response: Response
  try {
    response = await fetch(`/api${path}`, { method })
  } catch {
    throw new Error(SERVER_DOWN)
  }

  const data = parseJson(await response.text())

  if(!response.ok) {
    if(typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      throw new Error(data.message)
    }
    throw new Error(SERVER_DOWN)
  }

  return data as T
}

export const createGame = (): Promise<GameDto> => {
  return request<GameDto>('/games', 'POST')
}

export const hitCard = (gameId: number, playerId: number): Promise<HitResponseDto> => {
  return request(`/games/${gameId}/players/${playerId}/hit`, 'POST')
}

export const standGame = (gameId: number, playerId: number): Promise<GameDto> => {
  return request<GameDto>(`/games/${gameId}/players/${playerId}/stand`, 'POST')
}
